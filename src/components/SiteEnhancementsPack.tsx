import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Bell, Check, Link2, Sparkles, X } from 'lucide-react';
import { Lang, WorkItem } from '../data/portfolioData';
import { BrandMark } from './BrandMark';
import { emitToast } from './ExperienceEnhancements';

export function workToSlug(work: WorkItem): string {
  const base = (work.en.shortLabel || `work-${work.id}`)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return base || `work-${work.id}`;
}

export function findWorkBySlug(works: WorkItem[], slug: string): WorkItem | undefined {
  const clean = slug.toLowerCase().trim();
  return works.find((w) => workToSlug(w) === clean || String(w.id) === clean);
}

/* 1. Elegant 0.6s Brand Preloader */
export const BrandPreloader: React.FC<{ reducedMotion: boolean }> = ({ reducedMotion }) => {
  const [visible, setVisible] = useState(!reducedMotion);
  const [fade, setFade] = useState(false);

  useEffect(() => {
    if (reducedMotion) {
      setVisible(false);
      return;
    }
    const t1 = window.setTimeout(() => setFade(true), 420);
    const t2 = window.setTimeout(() => setVisible(false), 680);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [reducedMotion]);

  if (!visible) return null;
  return (
    <div
      aria-hidden="true"
      className={`print:hidden fixed inset-0 z-[70] flex flex-col items-center justify-center bg-[#070b14] transition-opacity duration-300 ${
        fade ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <BrandMark className="w-12 h-12 mb-3" />
      <p className="font-decorative text-lg font-bold tracking-[0.18em] text-gold-blue">
        RAFAYEL ATAYAN
      </p>
      <div className="mt-4 w-28 h-[2px] rounded-full overflow-hidden bg-[#6fa3e6]/20">
        <div
          className="h-full w-full"
          style={{
            background: 'linear-gradient(90deg, #d9a13b, #ecc474, #6fa3e6)',
          }}
        />
      </div>
    </div>
  );
};

/* 2. Magnetic CTA Button Wrapper */
export const MagneticButton: React.FC<{ children: React.ReactNode; disabled?: boolean; className?: string }> = ({
  children,
  disabled = false,
  className = '',
}) => {
  const ref = useRef<HTMLDivElement>(null);

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (disabled || !ref.current || window.matchMedia('(pointer: coarse)').matches) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.14;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.14;
    ref.current.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
  };

  const onLeave = () => {
    if (ref.current) ref.current.style.transform = 'translate3d(0, 0, 0)';
  };

  return (
    <div
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      className={`inline-block transition-transform duration-200 ease-out ${className}`}
    >
      {children}
    </div>
  );
};

/* 3. Smooth 3D Tilt Wrapper for Artwork Cards */
export const TiltCard: React.FC<{
  children: React.ReactNode;
  disabled?: boolean;
  className?: string;
  onClick?: () => void;
  onDoubleClick?: (e: React.MouseEvent) => void;
}> = ({ children, disabled = false, className = '', onClick, onDoubleClick }) => {
  const ref = useRef<HTMLElement>(null);

  const onMove = (e: React.MouseEvent<HTMLElement>) => {
    if (disabled || !ref.current || window.matchMedia('(pointer: coarse)').matches) return;
    const rect = ref.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    ref.current.style.transform = `perspective(1100px) rotateX(${(-py * 4.5).toFixed(2)}deg) rotateY(${(px * 4.5).toFixed(2)}deg)`;
  };

  const onLeave = () => {
    if (ref.current) ref.current.style.transform = 'perspective(1100px) rotateX(0deg) rotateY(0deg)';
  };

  return (
    <article
      ref={ref}
      onClick={onClick}
      onDoubleClick={onDoubleClick}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      className={`transition-transform duration-200 ease-out ${className}`}
      style={{ transformStyle: 'preserve-3d' }}
    >
      {children}
    </article>
  );
};

/* 4. Small Copy-Section-Link Button */
export const SectionShareButton: React.FC<{ sectionId: string; lang: Lang }> = ({ sectionId, lang }) => {
  const [copied, setCopied] = useState(false);

  const onCopy = async () => {
    const url = `${window.location.origin}/#${sectionId}`;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // fallback toast below
    }
    setCopied(true);
    emitToast(lang === 'hy' ? 'Բաժնի հղումը պատճենվեց' : lang === 'ru' ? 'Ссылка на раздел скопирована' : 'Section link copied');
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <button
      type="button"
      onClick={onCopy}
      title={lang === 'hy' ? 'Կիսվել այս բաժնով' : lang === 'ru' ? 'Поделиться разделом' : 'Share this section'}
      aria-label="Share section"
      className="print:hidden inline-flex items-center justify-center w-7 h-7 rounded-lg border border-[#6fa3e6]/22 text-[#8f9cb5] hover:border-[#d9a13b]/60 hover:text-[#ecc474] transition-colors shrink-0"
    >
      {copied ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Link2 className="w-3.5 h-3.5" />}
    </button>
  );
};

/* 5. Clean Partners & Supporters Marquee Strip */
export const PartnersMarquee: React.FC<{ lang: Lang; onPartnerClick: () => void }> = ({ lang, onPartnerClick }) => {
  const items =
    lang === 'hy'
      ? ['Մշակութային կենտրոններ', 'Դպրոցներ և համալսարաններ', 'Համայնքապետարաններ', 'Սրճարաններ և հյուրանոցներ', 'Մասնավոր հավաքածուներ', 'Հիմնադրամներ և աջակիցներ']
      : lang === 'ru'
      ? ['Культурные центры', 'Школы и вузы', 'Муниципалитеты', 'Кафе и отели', 'Частные коллекции', 'Фонды и спонсоры']
      : ['Cultural Centers', 'Schools & Universities', 'Municipalities', 'Cafés & Hospitality', 'Private Collections', 'Foundations & Sponsors'];

  return (
    <section className="py-10 border-t border-[#6fa3e6]/15 overflow-hidden">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#ecc474]">
          {lang === 'hy' ? 'Համագործակցության ուղղություններ' : lang === 'ru' ? 'Направления партнёрства' : 'Collaboration & Partners'}
        </p>
        <button
          type="button"
          onClick={onPartnerClick}
          className="text-xs font-medium text-[#7fb0f0] hover:text-[#ecc474] transition-colors self-start sm:self-auto"
        >
          {lang === 'hy' ? 'Դիմել արագ գործընկերության →' : lang === 'ru' ? 'Стать партнёром →' : 'Partner With Me →'}
        </button>
      </div>
      <div className="overflow-hidden select-none">
        <div className="marquee-track text-sm font-medium text-[#d6dce8]/80">
          {[...items, ...items].map((label, idx) => (
            <span key={`${label}-${idx}`} className="inline-flex items-center gap-3 px-4 py-2 rounded-xl border border-[#6fa3e6]/18 bg-[#0d172a]/70 whitespace-nowrap">
              <span className="w-1.5 h-1.5 rounded-full bg-[#ecc474]/80" />
              <span>{label}</span>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
};

/* 6. Floating "Back to Previous Section" Button */
export const BackToPrevSectionButton: React.FC<{ lang: Lang }> = ({ lang }) => {
  const [prevId, setPrevId] = useState<string | null>(null);
  const currentRef = useRef<string>('top');

  useEffect(() => {
    const onHash = () => {
      const next = window.location.hash.replace(/^#/, '');
      if (next && next !== currentRef.current && !next.startsWith('work-')) {
        setPrevId(currentRef.current);
        currentRef.current = next;
      }
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  if (!prevId || prevId === currentRef.current) return null;

  return (
    <button
      type="button"
      onClick={() => {
        const target = prevId;
        setPrevId(null);
        currentRef.current = target;
        document.getElementById(target)?.scrollIntoView({ behavior: 'smooth' });
      }}
      className="print:hidden fixed left-4 bottom-[8.25rem] lg:bottom-5 z-30 inline-flex items-center gap-1.5 h-9 px-3 rounded-full border border-[#6fa3e6]/35 bg-[#0d182c]/95 text-[11px] font-medium text-[#d6dce8] hover:border-[#d9a13b] hover:text-[#ecc474] shadow-[0_6px_22px_rgba(0,0,0,0.45)] transition-colors"
    >
      <ArrowLeft className="w-3.5 h-3.5" />
      <span>{lang === 'hy' ? 'Նախորդ բաժին' : lang === 'ru' ? 'Назад' : 'Previous'}</span>
    </button>
  );
};

/* 7. Gentle Once-Only Subscribe Pop-up */
export const SubscribePopup: React.FC<{ lang: Lang }> = ({ lang }) => {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState('');

  useEffect(() => {
    try {
      if (localStorage.getItem('ra_sub_popup_seen')) return;
    } catch {
      return;
    }
    const timer = window.setTimeout(() => setOpen(true), 28000);
    return () => window.clearTimeout(timer);
  }, []);

  const dismiss = () => {
    setOpen(false);
    try {
      localStorage.setItem('ra_sub_popup_seen', '1');
    } catch {
      // ignore
    }
  };

  if (!open) return null;

  return (
    <div className="print:hidden fixed bottom-20 lg:bottom-6 right-4 sm:right-6 z-40 w-[calc(100vw-2rem)] max-w-xs rounded-2xl border border-[#d9a13b]/45 bg-[#0d172a]/96 backdrop-blur-md p-4 shadow-[0_18px_46px_rgba(0,0,0,0.58)] space-y-3">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#ecc474]">
          <Bell className="w-3.5 h-3.5" />
          <span>{lang === 'hy' ? 'Նոր աշխատանքների մասին' : lang === 'ru' ? 'Новые работы' : 'New Artwork Alerts'}</span>
        </div>
        <button type="button" onClick={dismiss} aria-label="Close" className="text-[#8f9cb5] hover:text-[#f4f2ed]">
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
      <p className="text-[11.5px] text-[#a6b0c3] leading-relaxed">
        {lang === 'hy'
          ? 'Թողեք էլ․ փոստը՝ նոր որմնանկարների և ազատ պատվերի ժամերի մասին առաջինը տեղեկանալու համար։'
          : lang === 'ru'
          ? 'Оставьте email, чтобы первыми узнавать о новых муралах и свободных датах.'
          : 'Leave your email for occasional updates on new murals and open commission slots.'}
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!email.trim()) return;
          try {
            localStorage.setItem('ra_subscribed_email', email.trim());
          } catch {
            // ignore
          }
          dismiss();
          emitToast(lang === 'hy' ? 'Շնորհակալություն բաժանորդագրության համար' : 'Subscribed successfully');
        }}
        className="flex gap-2"
      >
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="email@example.com"
          className="flex-1 min-w-0 h-8 px-2.5 rounded-lg bg-[#080f1e] border border-[#6fa3e6]/25 text-xs text-[#f4f2ed]"
        />
        <button type="submit" className="h-8 px-3 rounded-lg bg-[#d9a13b] text-[#070b14] text-xs font-semibold shrink-0">
          OK
        </button>
      </form>
    </div>
  );
};

/* 8. Custom Branded 404 View */
export const NotFoundView: React.FC<{ lang: Lang; onGoHome: () => void }> = ({ lang, onGoHome }) => (
  <div className="relative min-h-screen flex items-center justify-center px-5 text-[#f4f2ed]">
    <div className="gallery-backdrop" aria-hidden="true" />
    <div className="gallery-grain" aria-hidden="true" />
    <div className="relative z-10 w-full max-w-md rounded-2xl border border-[#d9a13b]/40 bg-[#0d172a]/92 backdrop-blur-md p-8 text-center space-y-5 shadow-[0_24px_60px_rgba(0,0,0,0.65)]">
      <BrandMark className="w-11 h-11 mx-auto" />
      <p className="font-decorative text-5xl font-bold text-gold-blue tabular-nums">404</p>
      <h1 className="font-display text-xl font-semibold">
        {lang === 'hy' ? 'Այս էջը չի գտնվել' : lang === 'ru' ? 'Страница не найдена' : 'Page Not Found'}
      </h1>
      <p className="text-xs text-[#a6b0c3] leading-relaxed">
        {lang === 'hy'
          ? 'Հնարավոր է հղումը սխալ է կամ աշխատանքը տեղափոխվել է։ Վերադարձեք գլխավոր պատկերասրահ։'
          : lang === 'ru'
          ? 'Ссылка могла устареть. Вернитесь в главную галерею.'
          : 'This URL may be outdated. Head back to the main portfolio gallery.'}
      </p>
      <button
        type="button"
        onClick={onGoHome}
        className="inline-flex items-center justify-center gap-2 h-10 px-6 rounded-xl bg-[#d9a13b] text-[#070b14] text-sm font-semibold"
      >
        <Sparkles className="w-4 h-4" />
        <span>{lang === 'hy' ? 'Վերադառնալ գլխավոր էջ' : lang === 'ru' ? 'На главную' : 'Return Home'}</span>
      </button>
    </div>
  </div>
);
