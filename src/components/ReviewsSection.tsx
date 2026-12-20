import React, { useEffect, useRef, useState } from 'react';
import { ImagePlus, Star, X } from 'lucide-react';
import {
  addDoc,
  collection,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  where,
} from 'firebase/firestore';
import { signInWithPopup, User } from 'firebase/auth';
import { Lang } from '../data/portfolioData';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from '../lib/firebase';

export interface ReviewData {
  id: string;
  authorName: string;
  role?: string;
  rating: number;
  text: string;
  projectType: 'mural' | 'portrait' | 'sponsor';
  photoDataUrl?: string;
  approved: boolean;
}

function compressReviewPhoto(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        const maxDim = 720;
        let w = img.width;
        let h = img.height;
        if (w > maxDim || h > maxDim) {
          const r = Math.min(maxDim / w, maxDim / h);
          w = Math.round(w * r);
          h = Math.round(h * r);
        }
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('no_ctx');
        ctx.drawImage(img, 0, 0, w, h);
        let q = 0.72;
        let out = canvas.toDataURL('image/jpeg', q);
        while (out.length > 210000 && q > 0.4) {
          q -= 0.1;
          out = canvas.toDataURL('image/jpeg', q);
        }
        if (out.length > 215000) throw new Error('too_large');
        resolve(out);
      } catch (err) {
        reject(err);
      } finally {
        URL.revokeObjectURL(url);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('load_failed'));
    };
    img.src = url;
  });
}

const COPY = {
  hy: {
    heading: 'Հաճախորդների կարծիքներ',
    sub: 'Պատվիրատուների և գործընկերների իրական գնահատականները որմնանկարների ու դիմանկարների մասին։',
    leaveBtn: 'Թողնել կարծիք',
    empty: 'Կարծիքները շուտով կավելանան։ Եղեք առաջինը՝ կիսվելու ձեր տպավորությամբ։',
    signInNote: 'Կարծիք ուղարկելու համար խնդրում ենք մուտք գործել Google-ով։ Կարծիքը կհրապարակվի հաստատելուց հետո։',
    signInBtn: 'Մուտք Google-ով',
    nameLbl: 'Ձեր անունը',
    roleLbl: 'Քաղաք կամ կազմակերպություն',
    typeLbl: 'Պատվերի տեսակը',
    ratingLbl: 'Գնահատական',
    textLbl: 'Կարծիք',
    photoLbl: 'Կցել աշխատանքի լուսանկար (ըստ ցանկության)',
    removePhoto: 'Հեռացնել',
    submit: 'Ուղարկել հաստատման',
    sentOk: 'Շնորհակալություն։ Ձեր կարծիքն ուղարկվել է հաստատման և շուտով կհայտնվի կայքում։',
    err: 'Չհաջողվեց ուղարկել։ Ստուգեք, որ տեքստը առնվազն 10 նշան է։',
    types: { mural: 'Որմնանկար', portrait: 'Դիմանկար', sponsor: 'Հովանավորություն' },
  },
  en: {
    heading: 'Client Reviews',
    sub: 'Verified feedback from clients and community partners on completed murals and portraits.',
    leaveBtn: 'Leave a Review',
    empty: 'Reviews will appear here as they are approved. Be the first to share your experience.',
    signInNote: 'Sign in with Google to submit a review. Reviews appear publicly once approved by the artist.',
    signInBtn: 'Sign in with Google',
    nameLbl: 'Your Name',
    roleLbl: 'City or Organization',
    typeLbl: 'Project Type',
    ratingLbl: 'Rating',
    textLbl: 'Your Review',
    photoLbl: 'Attach Artwork Photo (optional)',
    removePhoto: 'Remove',
    submit: 'Submit for Approval',
    sentOk: 'Thank you. Your review was submitted and will appear once approved.',
    err: 'Could not submit. Make sure your message has at least 10 characters.',
    types: { mural: 'Mural', portrait: 'Portrait', sponsor: 'Sponsorship' },
  },
  ru: {
    heading: 'Отзывы клиентов',
    sub: 'Реальные впечатления заказчиков и партнёров о выполненных муралах и портретах.',
    leaveBtn: 'Оставить отзыв',
    empty: 'Отзывы появятся здесь после одобрения. Станьте первым, кто поделится впечатлением.',
    signInNote: 'Войдите через Google, чтобы оставить отзыв. Отзыв появится на сайте после одобрения.',
    signInBtn: 'Войти через Google',
    nameLbl: 'Ваше имя',
    roleLbl: 'Город или организация',
    typeLbl: 'Тип заказа',
    ratingLbl: 'Оценка',
    textLbl: 'Ваш отзыв',
    photoLbl: 'Прикрепить фото работы (необязательно)',
    removePhoto: 'Убрать',
    submit: 'Отправить на проверку',
    sentOk: 'Спасибо! Отзыв отправлен на модерацию и скоро появится на сайте.',
    err: 'Не удалось отправить. Проверьте, что текст содержит не менее 10 символов.',
    types: { mural: 'Мурал', portrait: 'Портрет', sponsor: 'Спонсорство' },
  },
} as const;

interface ReviewsSectionProps {
  lang: Lang;
  user: User | null;
  refreshToken: number;
}

export const ReviewsSection: React.FC<ReviewsSectionProps> = ({ lang, user, refreshToken }) => {
  const t = COPY[lang];
  const [reviews, setReviews] = useState<ReviewData[]>([]);
  const [modalOpen, setModalOpen] = useState(false);

  const [authorName, setAuthorName] = useState('');
  const [role, setRole] = useState('');
  const [rating, setRating] = useState(5);
  const [projectType, setProjectType] = useState<'mural' | 'portrait' | 'sponsor'>('portrait');
  const [text, setText] = useState('');
  const [photoDataUrl, setPhotoDataUrl] = useState('');
  const photoInputRef = useRef<HTMLInputElement>(null);
  const [feedback, setFeedback] = useState<{ kind: 'idle' | 'ok' | 'err'; msg: string }>({
    kind: 'idle',
    msg: '',
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const q = query(
          collection(db, 'reviews'),
          where('approved', '==', true),
          orderBy('createdAt', 'desc'),
          limit(12)
        );
        const snap = await getDocs(q);
        if (!active) return;
        setReviews(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ReviewData, 'id'>) })));
      } catch (err) {
        try {
          handleFirestoreError(err, OperationType.LIST, 'reviews');
        } catch {
          // keep empty state cleanly
        }
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [refreshToken]);

  useEffect(() => {
    if (!modalOpen) return;
    document.body.classList.add('no-scroll');
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setModalOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.classList.remove('no-scroll');
      window.removeEventListener('keydown', onKey);
    };
  }, [modalOpen]);

  const handleSignIn = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch {
      // cancelled or blocked
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !user.emailVerified) return;
    if (text.trim().length < 10 || authorName.trim().length < 2) {
      setFeedback({ kind: 'err', msg: t.err });
      return;
    }
    setSubmitting(true);
    setFeedback({ kind: 'idle', msg: '' });
    try {
      await addDoc(collection(db, 'reviews'), {
        authorUid: user.uid,
        authorName: authorName.trim().slice(0, 80),
        role: role.trim().slice(0, 100),
        rating: Math.max(1, Math.min(5, rating)),
        text: text.trim().slice(0, 800),
        projectType,
        ...(photoDataUrl ? { photoDataUrl } : {}),
        approved: false,
        createdAt: serverTimestamp(),
      });
      setFeedback({ kind: 'ok', msg: t.sentOk });
      setAuthorName('');
      setRole('');
      setText('');
      setPhotoDataUrl('');
      setRating(5);
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.CREATE, 'reviews');
      } catch {
        setFeedback({ kind: 'err', msg: t.err });
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="reviews"
      className="scroll-mt-24 py-16 md:py-20 border-t border-[#6fa3e6]/15"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
        <div className="max-w-2xl">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#f4f2ed]">
            {t.heading}
          </h2>
          <p className="mt-3 text-[15px] text-[#a6b0c3] leading-relaxed">{t.sub}</p>
        </div>
        <button
          type="button"
          onClick={() => {
            setAuthorName((prev) => prev || user?.displayName || '');
            setFeedback({ kind: 'idle', msg: '' });
            setModalOpen(true);
          }}
          className="inline-flex items-center h-10 px-4 rounded-lg border border-[#d9a13b]/50 text-xs font-semibold text-[#ecc474] hover:bg-[#d9a13b] hover:text-[#070b14] transition-colors self-start sm:self-auto whitespace-nowrap"
        >
          {t.leaveBtn}
        </button>
      </div>

      {reviews.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#6fa3e6]/25 bg-[#0d172a]/50 py-12 px-6 text-center text-sm text-[#a6b0c3]">
          {t.empty}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {reviews.map((rev) => (
            <article
              key={rev.id}
              className="flex flex-col rounded-2xl border border-[#6fa3e6]/18 bg-[#0d172a]/90 p-5 gap-3"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-0.5 text-[#ecc474]" aria-label={`${rev.rating}/5`}>
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`w-3.5 h-3.5 ${i < rev.rating ? 'fill-current' : 'opacity-25'}`}
                    />
                  ))}
                </div>
                <span className="text-[11px] font-medium text-[#7fb0f0]">
                  {t.types[rev.projectType]}
                </span>
              </div>
              {rev.photoDataUrl && rev.photoDataUrl.startsWith('data:image/jpeg;base64,') && (
                <div className="aspect-[16/10] w-full rounded-xl overflow-hidden border border-[#6fa3e6]/20 bg-[#080f1e]">
                  <img
                    src={rev.photoDataUrl}
                    alt={`${rev.authorName} artwork photo`}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              <p className="text-sm text-[#d6dce8] leading-relaxed">“{rev.text}”</p>
              <div className="mt-auto pt-3 border-t border-[#6fa3e6]/14">
                <p className="text-xs font-semibold text-[#f4f2ed]">{rev.authorName}</p>
                {rev.role && <p className="text-[11px] text-[#a6b0c3]">{rev.role}</p>}
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Review Submission Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t.leaveBtn}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#040811]/80 backdrop-blur-sm"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="w-full max-w-md max-h-[90dvh] flex flex-col overflow-hidden rounded-2xl border border-[#6fa3e6]/30 bg-[#0d172a] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="shrink-0 flex items-center justify-between gap-2 px-6 py-4 border-b border-[#6fa3e6]/16">
              <h3 className="text-base font-semibold text-[#f4f2ed]">{t.leaveBtn}</h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close"
                className="p-1 text-[#a6b0c3] hover:text-[#f4f2ed]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto flex-1 min-h-0 space-y-4">

            {!user ? (
              <div className="space-y-4 py-2">
                <p className="text-xs text-[#a6b0c3] leading-relaxed">{t.signInNote}</p>
                <button
                  type="button"
                  onClick={handleSignIn}
                  className="w-full h-10 rounded-lg bg-[#d9a13b] text-[#070b14] text-sm font-semibold hover:bg-[#ecc474] transition-colors"
                >
                  {t.signInBtn}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3.5">
                <label className="flex flex-col gap-1 text-xs text-[#a6b0c3]">
                  <span>{t.nameLbl}</span>
                  <input
                    type="text"
                    required
                    maxLength={80}
                    value={authorName}
                    onChange={(e) => setAuthorName(e.target.value)}
                    className="h-10 px-3 rounded-lg bg-[#080f1e] border border-[#6fa3e6]/25 text-sm text-[#f4f2ed]"
                  />
                </label>

                <label className="flex flex-col gap-1 text-xs text-[#a6b0c3]">
                  <span>{t.roleLbl}</span>
                  <input
                    type="text"
                    maxLength={100}
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="h-10 px-3 rounded-lg bg-[#080f1e] border border-[#6fa3e6]/25 text-sm text-[#f4f2ed]"
                  />
                </label>

                <div className="grid grid-cols-2 gap-3">
                  <label className="flex flex-col gap-1 text-xs text-[#a6b0c3]">
                    <span>{t.typeLbl}</span>
                    <select
                      value={projectType}
                      onChange={(e) => setProjectType(e.target.value as 'mural' | 'portrait' | 'sponsor')}
                      className="h-10 px-2.5 rounded-lg bg-[#080f1e] border border-[#6fa3e6]/25 text-sm text-[#f4f2ed]"
                    >
                      <option value="portrait">{t.types.portrait}</option>
                      <option value="mural">{t.types.mural}</option>
                      <option value="sponsor">{t.types.sponsor}</option>
                    </select>
                  </label>

                  <div className="flex flex-col gap-1 text-xs text-[#a6b0c3]">
                    <span>{t.ratingLbl}</span>
                    <div className="h-10 flex items-center gap-1 px-2">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <button
                          key={n}
                          type="button"
                          onClick={() => setRating(n)}
                          aria-label={`${n} stars`}
                        >
                          <Star
                            className={`w-5 h-5 ${
                              n <= rating ? 'text-[#ecc474] fill-current' : 'text-[#6fa3e6]/30'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <label className="flex flex-col gap-1 text-xs text-[#a6b0c3]">
                  <span>{t.textLbl}</span>
                  <textarea
                    required
                    minLength={10}
                    maxLength={800}
                    rows={4}
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    className="px-3 py-2.5 rounded-lg bg-[#080f1e] border border-[#6fa3e6]/25 text-sm text-[#f4f2ed]"
                  />
                </label>

                <div className="flex flex-col gap-1.5 text-xs text-[#a6b0c3]">
                  <input
                    ref={photoInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (!f || !f.type.startsWith('image/')) return;
                      try {
                        const compressed = await compressReviewPhoto(f);
                        setPhotoDataUrl(compressed);
                        setFeedback((prev) => (prev.kind === 'err' ? { kind: 'idle', msg: '' } : prev));
                      } catch {
                        setFeedback({
                          kind: 'err',
                          msg:
                            lang === 'hy'
                              ? 'Նկարը չհաջողվեց կցել։ Փորձեք ավելի փոքր կամ JPG/PNG նկար։'
                              : lang === 'ru'
                              ? 'Не удалось прикрепить фото. Попробуйте изображение меньшего размера.'
                              : 'Could not attach image. Try a smaller JPG or PNG photo.',
                        });
                      } finally {
                        e.target.value = '';
                      }
                    }}
                  />
                  {!photoDataUrl ? (
                    <button
                      type="button"
                      onClick={() => photoInputRef.current?.click()}
                      className="inline-flex items-center justify-center gap-2 h-9 px-3 rounded-lg border border-dashed border-[#6fa3e6]/35 bg-[#080f1e]/60 text-xs text-[#d6dce8] hover:border-[#d9a13b]/60 transition-colors"
                    >
                      <ImagePlus className="w-3.5 h-3.5 text-[#ecc474]" />
                      {t.photoLbl}
                    </button>
                  ) : (
                    <div className="flex items-center gap-3 p-2 rounded-lg border border-[#d9a13b]/40 bg-[#080f1e]">
                      <img
                        src={photoDataUrl}
                        alt="Review upload"
                        className="w-12 h-12 rounded-md object-cover shrink-0"
                      />
                      <button
                        type="button"
                        onClick={() => setPhotoDataUrl('')}
                        className="text-xs text-[#a6b0c3] hover:text-[#f4f2ed]"
                      >
                        {t.removePhoto}
                      </button>
                    </div>
                  )}
                </div>

                {feedback.msg && (
                  <p
                    className={`text-xs px-3 py-2 rounded-lg border ${
                      feedback.kind === 'ok'
                        ? 'border-emerald-400/40 bg-emerald-500/10 text-emerald-200'
                        : 'border-red-400/40 bg-red-500/10 text-red-200'
                    }`}
                  >
                    {feedback.msg}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full h-10 rounded-lg bg-[#d9a13b] text-[#070b14] text-sm font-semibold hover:bg-[#ecc474] disabled:opacity-60 transition-colors"
                >
                  {t.submit}
                </button>
              </form>
            )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
