import React, { useEffect, useState } from 'react';
import { Star, X } from 'lucide-react';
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
  approved: boolean;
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
        approved: false,
        createdAt: serverTimestamp(),
      });
      setFeedback({ kind: 'ok', msg: t.sentOk });
      setAuthorName('');
      setRole('');
      setText('');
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
          <h2 className="font-[var(--font-display)] text-2xl sm:text-3xl font-semibold tracking-tight text-[#f4f2ed]">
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
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#040811]/80 backdrop-blur-sm"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-[#6fa3e6]/30 bg-[#0d172a] p-6 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2">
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
      )}
    </section>
  );
};
