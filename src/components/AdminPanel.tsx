import React, { useEffect, useState } from 'react';
import { Check, LogOut, Plus, ShieldCheck, Trash2, X } from 'lucide-react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { signInWithPopup, signOut, User } from 'firebase/auth';
import { Lang } from '../data/portfolioData';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  isAdminUser,
  OperationType,
  sanitizeId,
} from '../lib/firebase';

import { DEFAULT_SITE_SETTINGS, QueueTone } from '../lib/promoAndVcard';

type Tab = 'orders' | 'artworks' | 'bookings' | 'reviews' | 'shop' | 'press' | 'settings';

interface AdminPanelProps {
  open: boolean;
  lang: Lang;
  user: User | null;
  onClose: () => void;
  onDataChanged: () => void;
}

const ADMIN_COPY = {
  hy: {
    title: 'Կառավարման վահանակ (Admin)',
    signInPrompt: 'Մուտք գործեք Google հաշվով (rafayelatayan2@gmail.com)՝ կայքի տվյալները կառավարելու համար։',
    signInBtn: 'Մուտք Google-ով',
    unauthorized: 'Այս հաշիվը չունի կառավարման իրավունք։ Մուտք գործեք հեղինակի Google հաշվով։',
    logout: 'Ելք',
    tabs: {
      orders: 'Պատվերներ',
      artworks: 'Նկարներ',
      bookings: 'Օրացույց',
      reviews: 'Կարծիքներ',
      shop: 'Խանութ',
      press: 'Մամուլ',
      settings: 'Հերթ և կոդ',
    },
    add: 'Ավելացնել',
    delete: 'Ջնջել',
    approve: 'Հաստատել',
    saved: 'Պահպանված է։',
    err: 'Չհաջողվեց պահպանել։ Ստուգեք դաշտերն ու իրավունքները։',
  },
  en: {
    title: 'Private Admin Panel',
    signInPrompt: 'Sign in with the owner Google account (rafayelatayan2@gmail.com) to manage live portfolio content.',
    signInBtn: 'Sign in with Google',
    unauthorized: 'This account does not have admin access. Sign in with the artist Google account.',
    logout: 'Sign Out',
    tabs: {
      orders: 'Orders',
      artworks: 'Artworks',
      bookings: 'Calendar',
      reviews: 'Reviews',
      shop: 'Shop',
      press: 'Press',
      settings: 'Queue & Promo',
    },
    add: 'Add',
    delete: 'Delete',
    approve: 'Approve',
    saved: 'Saved.',
    err: 'Could not save. Check required fields and permissions.',
  },
  ru: {
    title: 'Панель управления (Admin)',
    signInPrompt: 'Войдите через Google-аккаунт владельца (rafayelatayan2@gmail.com) для управления контентом сайта.',
    signInBtn: 'Войти через Google',
    unauthorized: 'У этого аккаунта нет прав администратора.',
    logout: 'Выйти',
    tabs: {
      orders: 'Заказы',
      artworks: 'Работы',
      bookings: 'Календарь',
      reviews: 'Отзывы',
      shop: 'Магазин',
      press: 'Пресса',
      settings: 'Очередь и код',
    },
    add: 'Добавить',
    delete: 'Удалить',
    approve: 'Одобрить',
    saved: 'Сохранено.',
    err: 'Не удалось сохранить. Проверьте поля и права.',
  },
} as const;

export const AdminPanel: React.FC<AdminPanelProps> = ({
  open,
  lang,
  user,
  onClose,
  onDataChanged,
}) => {
  const t = ADMIN_COPY[lang];
  const adminOk = isAdminUser(user);

  const [tab, setTab] = useState<Tab>('orders');
  const [notice, setNotice] = useState('');

  const [orders, setOrders] = useState<Array<Record<string, any>>>([]);
  const [artworks, setArtworks] = useState<Array<Record<string, any>>>([]);
  const [bookings, setBookings] = useState<Array<Record<string, any>>>([]);
  const [reviews, setReviews] = useState<Array<Record<string, any>>>([]);
  const [shopItems, setShopItems] = useState<Array<Record<string, any>>>([]);
  const [pressItems, setPressItems] = useState<Array<Record<string, any>>>([]);
  const [subscribers, setSubscribers] = useState<Array<Record<string, any>>>([]);

  const [queueTone, setQueueTone] = useState<QueueTone>(DEFAULT_SITE_SETTINGS.queueTone);
  const [queueHy, setQueueHy] = useState(DEFAULT_SITE_SETTINGS.queueHy);
  const [queueEn, setQueueEn] = useState(DEFAULT_SITE_SETTINGS.queueEn);
  const [queueRu, setQueueRu] = useState(DEFAULT_SITE_SETTINGS.queueRu);
  const [promoCode, setPromoCode] = useState(DEFAULT_SITE_SETTINGS.promoCode);
  const [promoPercent, setPromoPercent] = useState(DEFAULT_SITE_SETTINGS.promoPercent);
  const [privateMode, setPrivateMode] = useState<boolean>(Boolean(DEFAULT_SITE_SETTINGS.privateMode));

  // Forms
  const [orderCode, setOrderCode] = useState('RA-101');
  const [orderTitle, setOrderTitle] = useState('');
  const [orderType, setOrderType] = useState<'mural' | 'portrait' | 'shop'>('portrait');
  const [orderEta, setOrderEta] = useState('');
  const [orderNote, setOrderNote] = useState('');

  const [artTitle, setArtTitle] = useState('');
  const [artCat, setArtCat] = useState<'mural' | 'drawing'>('mural');
  const [artYear, setArtYear] = useState('2026');
  const [artLoc, setArtLoc] = useState('');
  const [artSpecs, setArtSpecs] = useState('');
  const [artDesc, setArtDesc] = useState('');
  const [artUrl, setArtUrl] = useState('');

  const [bookMonth, setBookMonth] = useState('2026-12');
  const [bookLabel, setBookLabel] = useState('Դեկտեմբեր 2026');
  const [bookStatus, setBookStatus] = useState<'available' | 'limited' | 'booked'>('booked');
  const [bookNote, setBookNote] = useState('');

  const [shopTitle, setShopTitle] = useState('');
  const [shopKind, setShopKind] = useState<'original' | 'print'>('print');
  const [shopPrice, setShopPrice] = useState(18000);
  const [shopSize, setShopSize] = useState('30 × 40 cm');
  const [shopMedium, setShopMedium] = useState('');
  const [shopUrl, setShopUrl] = useState('');
  const [shopAvail, setShopAvail] = useState<'available' | 'reserved' | 'sold'>('available');

  const [pressKind, setPressKind] = useState<'exhibition' | 'award' | 'press'>('exhibition');
  const [pressYear, setPressYear] = useState('2026');
  const [pressTitle, setPressTitle] = useState('');
  const [pressVenue, setPressVenue] = useState('');
  const [pressSummary, setPressSummary] = useState('');
  const [pressLink, setPressLink] = useState('');

  const loadAll = async () => {
    if (!adminOk) return;
    try {
      const [oSnap, aSnap, bSnap, rSnap, sSnap, pSnap, subSnap, qDoc] = await Promise.all([
        getDocs(query(collection(db, 'orders'), limit(50))),
        getDocs(query(collection(db, 'artworks'), orderBy('createdAt', 'desc'), limit(50))),
        getDocs(query(collection(db, 'bookings'), orderBy('monthKey', 'asc'), limit(24))),
        getDocs(query(collection(db, 'reviews'), orderBy('createdAt', 'desc'), limit(50))),
        getDocs(query(collection(db, 'shopItems'), orderBy('createdAt', 'desc'), limit(50))),
        getDocs(query(collection(db, 'pressItems'), orderBy('year', 'desc'), limit(50))),
        getDocs(query(collection(db, 'subscribers'), orderBy('createdAt', 'desc'), limit(100))),
        getDoc(doc(db, 'siteSettings', 'queue')),
      ]);
      setOrders(oSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
      setArtworks(aSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
      setBookings(bSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
      setReviews(rSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
      setShopItems(sSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
      setPressItems(pSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
      setSubscribers(subSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
      if (qDoc.exists()) {
        const qd = qDoc.data();
        if (qd.queueTone) setQueueTone(qd.queueTone);
        if (typeof qd.queueHy === 'string') setQueueHy(qd.queueHy);
        if (typeof qd.queueEn === 'string') setQueueEn(qd.queueEn);
        if (typeof qd.queueRu === 'string') setQueueRu(qd.queueRu);
        if (typeof qd.promoCode === 'string') setPromoCode(qd.promoCode);
        if (typeof qd.promoPercent === 'number') setPromoPercent(qd.promoPercent);
        if (typeof qd.privateMode === 'boolean') setPrivateMode(qd.privateMode);
      }
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.LIST, 'admin-load');
      } catch {
        setNotice(t.err);
      }
    }
  };

  useEffect(() => {
    if (open && adminOk) loadAll();
  }, [open, adminOk]);

  useEffect(() => {
    if (!open) return;
    document.body.classList.add('no-scroll');
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.classList.remove('no-scroll');
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  const flash = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(''), 2500);
  };

  const handleCreateOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = sanitizeId(orderCode.toUpperCase());
    if (code.length < 4 || !orderTitle.trim()) return;
    try {
      await setDoc(doc(db, 'orders', code), {
        code,
        title: orderTitle.trim().slice(0, 140),
        type: orderType,
        status: 'received',
        eta: orderEta.trim().slice(0, 60),
        note: orderNote.trim().slice(0, 500),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setOrderTitle('');
      setOrderEta('');
      setOrderNote('');
      flash(t.saved);
      await loadAll();
      onDataChanged();
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.CREATE, `orders/${code}`);
      } catch {
        flash(t.err);
      }
    }
  };

  const handleUpdateOrderStatus = async (code: string, status: string) => {
    try {
      await updateDoc(doc(db, 'orders', code), {
        status,
        updatedAt: serverTimestamp(),
      });
      flash(t.saved);
      await loadAll();
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.UPDATE, `orders/${code}`);
      } catch {
        flash(t.err);
      }
    }
  };

  const handleCreateArtwork = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!artTitle.trim()) return;
    const safeUrl = artUrl.trim().startsWith('https://') ? artUrl.trim() : '';
    try {
      await addDoc(collection(db, 'artworks'), {
        title: artTitle.trim().slice(0, 140),
        category: artCat,
        year: artYear,
        location: artLoc.trim().slice(0, 120),
        specs: artSpecs.trim().slice(0, 160),
        description: artDesc.trim().slice(0, 1200),
        imageUrl: safeUrl,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setArtTitle('');
      setArtLoc('');
      setArtSpecs('');
      setArtDesc('');
      setArtUrl('');
      flash(t.saved);
      await loadAll();
      onDataChanged();
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.CREATE, 'artworks');
      } catch {
        flash(t.err);
      }
    }
  };

  const handleSaveBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = sanitizeId(bookMonth);
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(bookMonth)) return;
    try {
      await setDoc(doc(db, 'bookings', id), {
        monthKey: bookMonth,
        label: bookLabel.trim().slice(0, 80) || bookMonth,
        status: bookStatus,
        note: bookNote.trim().slice(0, 200),
        updatedAt: serverTimestamp(),
      });
      setBookNote('');
      flash(t.saved);
      await loadAll();
      onDataChanged();
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.WRITE, `bookings/${id}`);
      } catch {
        flash(t.err);
      }
    }
  };

  const handleCreateShopItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!shopTitle.trim()) return;
    const safeUrl = shopUrl.trim().startsWith('https://') ? shopUrl.trim() : '';
    try {
      await addDoc(collection(db, 'shopItems'), {
        title: shopTitle.trim().slice(0, 120),
        kind: shopKind,
        priceAmd: Math.max(0, Number(shopPrice) || 0),
        size: shopSize.trim().slice(0, 60),
        medium: shopMedium.trim().slice(0, 100),
        availability: shopAvail,
        imageUrl: safeUrl,
        description: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setShopTitle('');
      setShopMedium('');
      setShopUrl('');
      flash(t.saved);
      await loadAll();
      onDataChanged();
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.CREATE, 'shopItems');
      } catch {
        flash(t.err);
      }
    }
  };

  const handleCreatePress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pressTitle.trim()) return;
    const safeUrl = pressLink.trim().startsWith('https://') ? pressLink.trim() : '';
    try {
      await addDoc(collection(db, 'pressItems'), {
        kind: pressKind,
        year: pressYear,
        title: pressTitle.trim().slice(0, 140),
        venue: pressVenue.trim().slice(0, 120),
        summary: pressSummary.trim().slice(0, 600),
        linkUrl: safeUrl,
        createdAt: serverTimestamp(),
      });
      setPressTitle('');
      setPressVenue('');
      setPressSummary('');
      setPressLink('');
      flash(t.saved);
      await loadAll();
      onDataChanged();
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.CREATE, 'pressItems');
      } catch {
        flash(t.err);
      }
    }
  };

  const handleDelete = async (col: string, id: string) => {
    try {
      await deleteDoc(doc(db, col, id));
      flash(t.saved);
      await loadAll();
      onDataChanged();
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.DELETE, `${col}/${id}`);
      } catch {
        flash(t.err);
      }
    }
  };

  const handleApproveReview = async (id: string, approved: boolean) => {
    try {
      await updateDoc(doc(db, 'reviews', id), { approved });
      flash(t.saved);
      await loadAll();
      onDataChanged();
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.UPDATE, `reviews/${id}`);
      } catch {
        flash(t.err);
      }
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.title}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#040811]/85 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[90dvh] flex flex-col rounded-2xl border border-[#d9a13b]/45 bg-[#0d172a] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="shrink-0 px-4 sm:px-5 py-3.5 border-b border-[#6fa3e6]/20 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <ShieldCheck className="w-5 h-5 text-[#ecc474] shrink-0" />
            <h2 className="text-sm sm:text-base font-semibold text-[#f4f2ed] truncate">{t.title}</h2>
          </div>
          <div className="flex items-center gap-2">
            {user && (
              <button
                type="button"
                onClick={() => signOut(auth)}
                className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-[#6fa3e6]/25 text-xs text-[#a6b0c3] hover:text-[#f4f2ed]"
              >
                <LogOut className="w-3.5 h-3.5" />
                {t.logout}
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close admin panel"
              className="w-8 h-8 rounded-lg flex items-center justify-center text-[#a6b0c3] hover:text-[#f4f2ed]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto space-y-5">
          {!user ? (
            <div className="py-12 text-center space-y-4">
              <p className="text-sm text-[#a6b0c3] max-w-md mx-auto">{t.signInPrompt}</p>
              <button
                type="button"
                onClick={() => signInWithPopup(auth, googleProvider).catch(() => flash(t.err))}
                className="inline-flex items-center h-11 px-6 rounded-lg bg-[#d9a13b] text-[#070b14] text-sm font-semibold hover:bg-[#ecc474]"
              >
                {t.signInBtn}
              </button>
              {notice && (
                <p className="text-xs px-3 py-2 rounded-lg border border-[#d9a13b]/40 bg-[#d9a13b]/15 text-[#ecc474] max-w-sm mx-auto">
                  {notice}
                </p>
              )}
            </div>
          ) : !adminOk ? (
            <div className="py-12 text-center space-y-3">
              <p className="text-sm text-red-300">{t.unauthorized}</p>
              <p className="text-xs text-[#a6b0c3] break-all">{user.email}</p>
            </div>
          ) : (
            <>
              {/* Tabs */}
              <div className="flex items-center gap-1.5 overflow-x-auto border-b border-[#6fa3e6]/16 pb-3 -mx-1 px-1">
                {(['orders', 'artworks', 'bookings', 'reviews', 'press', 'settings'] as Tab[]).map(
                  (key) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setTab(key)}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                        tab === key
                          ? 'bg-[#d9a13b] text-[#070b14]'
                          : 'bg-[#080f1e] text-[#a6b0c3] hover:text-[#f4f2ed]'
                      }`}
                    >
                      {t.tabs[key]}
                    </button>
                  )
                )}
              </div>

              {notice && (
                <p className="text-xs px-3 py-2 rounded-lg border border-[#d9a13b]/40 bg-[#d9a13b]/15 text-[#ecc474]">
                  {notice}
                </p>
              )}

              {/* ORDERS TAB */}
              {tab === 'orders' && (
                <div className="space-y-4">
                  <form onSubmit={handleCreateOrder} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
                    <input value={orderCode} onChange={(e) => setOrderCode(e.target.value)} placeholder="RA-101" className="h-9 px-3 rounded-lg bg-[#080f1e] border border-[#6fa3e6]/25 text-xs text-[#f4f2ed]" required />
                    <input value={orderTitle} onChange={(e) => setOrderTitle(e.target.value)} placeholder="Title" className="h-9 px-3 rounded-lg bg-[#080f1e] border border-[#6fa3e6]/25 text-xs text-[#f4f2ed]" required />
                    <select value={orderType} onChange={(e) => setOrderType(e.target.value as any)} className="h-9 px-2 rounded-lg bg-[#080f1e] border border-[#6fa3e6]/25 text-xs text-[#f4f2ed]">
                      <option value="portrait">Portrait</option>
                      <option value="mural">Mural</option>
                      <option value="shop">Shop</option>
                    </select>
                    <input value={orderEta} onChange={(e) => setOrderEta(e.target.value)} placeholder="ETA (e.g. 25 Jan)" className="h-9 px-3 rounded-lg bg-[#080f1e] border border-[#6fa3e6]/25 text-xs text-[#f4f2ed]" />
                    <button type="submit" className="inline-flex items-center justify-center gap-1 h-9 px-3 rounded-lg bg-[#d9a13b] text-[#070b14] text-xs font-semibold">
                      <Plus className="w-3.5 h-3.5" /> {t.add}
                    </button>
                    <input value={orderNote} onChange={(e) => setOrderNote(e.target.value)} placeholder="Optional note" className="sm:col-span-2 lg:col-span-5 h-9 px-3 rounded-lg bg-[#080f1e] border border-[#6fa3e6]/25 text-xs text-[#f4f2ed]" />
                  </form>
                  <div className="divide-y divide-[#6fa3e6]/14 border-y border-[#6fa3e6]/14">
                    {orders.map((o) => (
                      <div key={o.id} className="py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
                        <div className="min-w-0 flex-1 break-words">
                          <span className="font-semibold text-[#ecc474]">{o.code}</span> · <span className="text-[#f4f2ed]">{o.title}</span>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <select
                            value={o.status}
                            onChange={(e) => handleUpdateOrderStatus(o.id, e.target.value)}
                            className="h-8 px-2 rounded bg-[#080f1e] border border-[#6fa3e6]/25 text-xs text-[#f4f2ed]"
                          >
                            <option value="received">received</option>
                            <option value="sketch">sketch</option>
                            <option value="painting">painting</option>
                            <option value="ready">ready</option>
                          </select>
                          <button type="button" onClick={() => handleDelete('orders', o.id)} className="p-1.5 text-red-300 hover:text-red-200"><Trash2 className="w-4 h-4" /></button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* ARTWORKS TAB */}
              {tab === 'artworks' && (
                <div className="space-y-4">
                  <form onSubmit={handleCreateArtwork} className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <input value={artTitle} onChange={(e) => setArtTitle(e.target.value)} placeholder="Artwork title" className="h-9 px-3 rounded-lg bg-[#080f1e] border border-[#6fa3e6]/25 text-xs text-[#f4f2ed]" required />
                    <div className="grid grid-cols-2 gap-2">
                      <select value={artCat} onChange={(e) => setArtCat(e.target.value as any)} className="h-9 px-2 rounded-lg bg-[#080f1e] border border-[#6fa3e6]/25 text-xs text-[#f4f2ed]">
                        <option value="mural">mural</option>
                        <option value="drawing">drawing</option>
                      </select>
                      <input value={artYear} onChange={(e) => setArtYear(e.target.value)} placeholder="2026" pattern="20[2-3][0-9]" className="h-9 px-3 rounded-lg bg-[#080f1e] border border-[#6fa3e6]/25 text-xs text-[#f4f2ed]" required />
                    </div>
                    <input value={artLoc} onChange={(e) => setArtLoc(e.target.value)} placeholder="Location (e.g. Yerevan, Armenia)" className="h-9 px-3 rounded-lg bg-[#080f1e] border border-[#6fa3e6]/25 text-xs text-[#f4f2ed]" />
                    <input value={artSpecs} onChange={(e) => setArtSpecs(e.target.value)} placeholder="Specs (e.g. Acrylic, 4×3m)" className="h-9 px-3 rounded-lg bg-[#080f1e] border border-[#6fa3e6]/25 text-xs text-[#f4f2ed]" />
                    <input value={artUrl} onChange={(e) => setArtUrl(e.target.value)} placeholder="https:// image URL (optional)" className="sm:col-span-2 h-9 px-3 rounded-lg bg-[#080f1e] border border-[#6fa3e6]/25 text-xs text-[#f4f2ed]" />
                    <textarea value={artDesc} onChange={(e) => setArtDesc(e.target.value)} placeholder="Short description" rows={2} className="sm:col-span-2 px-3 py-2 rounded-lg bg-[#080f1e] border border-[#6fa3e6]/25 text-xs text-[#f4f2ed]" />
                    <button type="submit" className="sm:col-span-2 h-9 rounded-lg bg-[#d9a13b] text-[#070b14] text-xs font-semibold">{t.add}</button>
                  </form>
                  <div className="divide-y divide-[#6fa3e6]/14 border-y border-[#6fa3e6]/14">
                    {artworks.map((a) => (
                      <div key={a.id} className="py-2.5 flex items-center justify-between gap-2 text-xs">
                        <span className="text-[#f4f2ed]">{a.title} ({a.year} · {a.category})</span>
                        <button type="button" onClick={() => handleDelete('artworks', a.id)} className="p-1.5 text-red-300"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* BOOKINGS TAB */}
              {tab === 'bookings' && (
                <div className="space-y-4">
                  <form onSubmit={handleSaveBooking} className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
                    <input value={bookMonth} onChange={(e) => setBookMonth(e.target.value)} placeholder="2027-01" className="h-9 px-3 rounded-lg bg-[#080f1e] border border-[#6fa3e6]/25 text-xs text-[#f4f2ed]" required />
                    <input value={bookLabel} onChange={(e) => setBookLabel(e.target.value)} placeholder="January 2027" className="h-9 px-3 rounded-lg bg-[#080f1e] border border-[#6fa3e6]/25 text-xs text-[#f4f2ed]" required />
                    <select value={bookStatus} onChange={(e) => setBookStatus(e.target.value as any)} className="h-9 px-2 rounded-lg bg-[#080f1e] border border-[#6fa3e6]/25 text-xs text-[#f4f2ed]">
                      <option value="available">available</option>
                      <option value="limited">limited</option>
                      <option value="booked">booked</option>
                    </select>
                    <button type="submit" className="h-9 rounded-lg bg-[#d9a13b] text-[#070b14] text-xs font-semibold">{t.add}</button>
                    <input value={bookNote} onChange={(e) => setBookNote(e.target.value)} placeholder="Short note" className="sm:col-span-4 h-9 px-3 rounded-lg bg-[#080f1e] border border-[#6fa3e6]/25 text-xs text-[#f4f2ed]" />
                  </form>
                  <div className="divide-y divide-[#6fa3e6]/14 border-y border-[#6fa3e6]/14">
                    {bookings.map((b) => (
                      <div key={b.id} className="py-2.5 flex items-center justify-between gap-2 text-xs">
                        <span className="text-[#f4f2ed]">{b.monthKey} · {b.label} — <strong className="text-[#ecc474]">{b.status}</strong></span>
                        <button type="button" onClick={() => handleDelete('bookings', b.id)} className="p-1.5 text-red-300"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* REVIEWS TAB */}
              {tab === 'reviews' && (
                <div className="divide-y divide-[#6fa3e6]/14 border-y border-[#6fa3e6]/14">
                  {reviews.map((r) => (
                    <div key={r.id} className="py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
                      <div className="max-w-lg">
                        <p className="text-[#f4f2ed] font-semibold">{r.authorName} · {r.rating}★</p>
                        <p className="text-[#a6b0c3] mt-0.5">{r.text}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleApproveReview(r.id, !r.approved)}
                          className={`inline-flex items-center gap-1 h-8 px-3 rounded text-xs font-semibold ${
                            r.approved
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : 'bg-[#d9a13b] text-[#070b14]'
                          }`}
                        >
                          <Check className="w-3.5 h-3.5" /> {r.approved ? 'Approved' : t.approve}
                        </button>
                        <button type="button" onClick={() => handleDelete('reviews', r.id)} className="p-1.5 text-red-300"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* SHOP TAB */}
              {tab === 'shop' && (
                <div className="space-y-4">
                  <form onSubmit={handleCreateShopItem} className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <input value={shopTitle} onChange={(e) => setShopTitle(e.target.value)} placeholder="Item title" className="h-9 px-3 rounded-lg bg-[#080f1e] border border-[#6fa3e6]/25 text-xs text-[#f4f2ed]" required />
                    <select value={shopKind} onChange={(e) => setShopKind(e.target.value as any)} className="h-9 px-2 rounded-lg bg-[#080f1e] border border-[#6fa3e6]/25 text-xs text-[#f4f2ed]">
                      <option value="print">print</option>
                      <option value="original">original</option>
                    </select>
                    <input type="number" value={shopPrice} onChange={(e) => setShopPrice(Number(e.target.value))} placeholder="Price AMD" className="h-9 px-3 rounded-lg bg-[#080f1e] border border-[#6fa3e6]/25 text-xs text-[#f4f2ed]" required />
                    <input value={shopSize} onChange={(e) => setShopSize(e.target.value)} placeholder="Size" className="h-9 px-3 rounded-lg bg-[#080f1e] border border-[#6fa3e6]/25 text-xs text-[#f4f2ed]" />
                    <input value={shopMedium} onChange={(e) => setShopMedium(e.target.value)} placeholder="Medium" className="h-9 px-3 rounded-lg bg-[#080f1e] border border-[#6fa3e6]/25 text-xs text-[#f4f2ed]" />
                    <select value={shopAvail} onChange={(e) => setShopAvail(e.target.value as any)} className="h-9 px-2 rounded-lg bg-[#080f1e] border border-[#6fa3e6]/25 text-xs text-[#f4f2ed]">
                      <option value="available">available</option>
                      <option value="reserved">reserved</option>
                      <option value="sold">sold</option>
                    </select>
                    <input value={shopUrl} onChange={(e) => setShopUrl(e.target.value)} placeholder="https:// image URL (optional)" className="sm:col-span-2 h-9 px-3 rounded-lg bg-[#080f1e] border border-[#6fa3e6]/25 text-xs text-[#f4f2ed]" />
                    <button type="submit" className="h-9 rounded-lg bg-[#d9a13b] text-[#070b14] text-xs font-semibold">{t.add}</button>
                  </form>
                  <div className="divide-y divide-[#6fa3e6]/14 border-y border-[#6fa3e6]/14">
                    {shopItems.map((s) => (
                      <div key={s.id} className="py-2.5 flex items-center justify-between gap-2 text-xs">
                        <span className="text-[#f4f2ed]">{s.title} · {Number(s.priceAmd).toLocaleString()} ֏ ({s.availability})</span>
                        <button type="button" onClick={() => handleDelete('shopItems', s.id)} className="p-1.5 text-red-300"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* PRESS TAB */}
              {tab === 'press' && (
                <div className="space-y-4">
                  <form onSubmit={handleCreatePress} className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <select value={pressKind} onChange={(e) => setPressKind(e.target.value as any)} className="h-9 px-2 rounded-lg bg-[#080f1e] border border-[#6fa3e6]/25 text-xs text-[#f4f2ed]">
                      <option value="exhibition">exhibition</option>
                      <option value="award">award</option>
                      <option value="press">press</option>
                    </select>
                    <input value={pressYear} onChange={(e) => setPressYear(e.target.value)} placeholder="2026" className="h-9 px-3 rounded-lg bg-[#080f1e] border border-[#6fa3e6]/25 text-xs text-[#f4f2ed]" required />
                    <input value={pressVenue} onChange={(e) => setPressVenue(e.target.value)} placeholder="Venue / Outlet" className="h-9 px-3 rounded-lg bg-[#080f1e] border border-[#6fa3e6]/25 text-xs text-[#f4f2ed]" />
                    <input value={pressTitle} onChange={(e) => setPressTitle(e.target.value)} placeholder="Title" className="sm:col-span-2 h-9 px-3 rounded-lg bg-[#080f1e] border border-[#6fa3e6]/25 text-xs text-[#f4f2ed]" required />
                    <input value={pressLink} onChange={(e) => setPressLink(e.target.value)} placeholder="https:// link (optional)" className="h-9 px-3 rounded-lg bg-[#080f1e] border border-[#6fa3e6]/25 text-xs text-[#f4f2ed]" />
                    <textarea value={pressSummary} onChange={(e) => setPressSummary(e.target.value)} placeholder="Summary" rows={2} className="sm:col-span-2 px-3 py-2 rounded-lg bg-[#080f1e] border border-[#6fa3e6]/25 text-xs text-[#f4f2ed]" />
                    <button type="submit" className="h-9 rounded-lg bg-[#d9a13b] text-[#070b14] text-xs font-semibold">{t.add}</button>
                  </form>
                  <div className="divide-y divide-[#6fa3e6]/14 border-y border-[#6fa3e6]/14">
                    {pressItems.map((p) => (
                      <div key={p.id} className="py-2.5 flex items-center justify-between gap-2 text-xs">
                        <span className="text-[#f4f2ed]">{p.year} · {p.title} ({p.kind})</span>
                        <button type="button" onClick={() => handleDelete('pressItems', p.id)} className="p-1.5 text-red-300"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* SETTINGS & SUBSCRIBERS TAB */}
              {tab === 'settings' && (
                <div className="space-y-6">
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      try {
                        await setDoc(doc(db, 'siteSettings', 'queue'), {
                          queueTone,
                          queueHy: queueHy.trim().slice(0, 120),
                          queueEn: queueEn.trim().slice(0, 120),
                          queueRu: queueRu.trim().slice(0, 120),
                          promoCode: promoCode.trim().toUpperCase().slice(0, 24),
                          promoPercent: Math.max(0, Math.min(40, Number(promoPercent) || 0)),
                          privateMode,
                          updatedAt: serverTimestamp(),
                        });
                        flash(t.saved);
                        onDataChanged();
                      } catch {
                        flash(t.err);
                      }
                    }}
                    className="grid grid-cols-1 sm:grid-cols-2 gap-3"
                  >
                    <select
                      value={queueTone}
                      onChange={(e) => setQueueTone(e.target.value as QueueTone)}
                      className="h-9 px-2.5 rounded-lg bg-[#080f1e] border border-[#6fa3e6]/25 text-xs text-[#f4f2ed]"
                    >
                      <option value="open">open (green)</option>
                      <option value="limited">limited (gold)</option>
                      <option value="full">full (red)</option>
                    </select>
                    <div className="flex items-center gap-2">
                      <input
                        value={promoCode}
                        onChange={(e) => setPromoCode(e.target.value)}
                        placeholder={lang === 'hy' ? 'Կոդ (ոչ պարտադիր)' : lang === 'ru' ? 'Код (необяз.)' : 'Optional promo code'}
                        className="flex-1 h-9 px-3 rounded-lg bg-[#080f1e] border border-[#6fa3e6]/25 text-xs uppercase text-[#f4f2ed]"
                      />
                      <input
                        type="number"
                        min={0}
                        max={40}
                        value={promoPercent}
                        onChange={(e) => setPromoPercent(Number(e.target.value))}
                        className="w-20 h-9 px-2.5 rounded-lg bg-[#080f1e] border border-[#6fa3e6]/25 text-xs text-[#f4f2ed] tabular-nums"
                      />
                      <span className="text-xs text-[#a6b0c3]">%</span>
                    </div>
                    <input
                      value={queueHy}
                      onChange={(e) => setQueueHy(e.target.value)}
                      placeholder="Queue badge (HY)"
                      className="sm:col-span-2 h-9 px-3 rounded-lg bg-[#080f1e] border border-[#6fa3e6]/25 text-xs text-[#f4f2ed]"
                    />
                    <input
                      value={queueEn}
                      onChange={(e) => setQueueEn(e.target.value)}
                      placeholder="Queue badge (EN)"
                      className="h-9 px-3 rounded-lg bg-[#080f1e] border border-[#6fa3e6]/25 text-xs text-[#f4f2ed]"
                    />
                    <input
                      value={queueRu}
                      onChange={(e) => setQueueRu(e.target.value)}
                      placeholder="Queue badge (RU)"
                      className="h-9 px-3 rounded-lg bg-[#080f1e] border border-[#6fa3e6]/25 text-xs text-[#f4f2ed]"
                    />
                    <label className="sm:col-span-2 flex items-start gap-3 p-3 rounded-xl border border-[#d9a13b]/35 bg-[#080f1e] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={privateMode}
                        onChange={(e) => setPrivateMode(e.target.checked)}
                        className="mt-0.5 accent-[#d9a13b] w-4 h-4 shrink-0"
                      />
                      <span className="text-xs leading-relaxed">
                        <strong className="block text-[#ecc474]">
                          {lang === 'hy'
                            ? 'Փակ ռեժիմ (միայն ես տեսնեմ կայքը)'
                            : lang === 'ru'
                            ? 'Закрытый режим (только для владельца)'
                            : 'Private Mode (Owner-Only Viewing)'}
                        </strong>
                        <span className="text-[#a6b0c3]">
                          {lang === 'hy'
                            ? 'Միացնելու դեպքում կայքը կբացվի միայն rafayelatayan2@gmail.com Google հաշվով մուտք գործելուց հետո։'
                            : lang === 'ru'
                            ? 'Если включено, сайт откроется только после входа через rafayelatayan2@gmail.com.'
                            : 'When enabled, visitors see a lock screen and only rafayelatayan2@gmail.com can enter and edit.'}
                        </span>
                      </span>
                    </label>
                    <button
                      type="submit"
                      className="sm:col-span-2 h-9 rounded-lg bg-[#d9a13b] text-[#fff8eb] text-xs font-semibold"
                    >
                      {t.saved.replace('։', '').replace('.', '')} / Save
                    </button>
                  </form>

                  <div className="space-y-2">
                    <h4 className="text-xs font-semibold text-[#ecc474]">
                      Subscribers ({subscribers.length})
                    </h4>
                    <div className="divide-y divide-[#6fa3e6]/14 border-y border-[#6fa3e6]/14 max-h-56 overflow-y-auto">
                      {subscribers.map((sub) => (
                        <div key={sub.id} className="py-2 flex items-center justify-between gap-2 text-xs">
                          <span className="text-[#f4f2ed] min-w-0 flex-1 break-all">
                            <span className="text-[#7fb0f0] uppercase mr-2">[{sub.channel}]</span>
                            {sub.contact}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleDelete('subscribers', sub.id)}
                            className="p-1.5 text-red-300 shrink-0"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="pt-4 border-t border-[#6fa3e6]/16 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h4 className="text-xs font-semibold text-[#ecc474]">
                        {lang === 'hy' ? 'Դիտումների հաշվիչ և Backup' : lang === 'ru' ? 'Статистика просмотров и Backup' : 'Artwork Views & JSON Backup'}
                      </h4>
                      <button
                        type="button"
                        onClick={() => {
                          const payload = {
                            exportedAt: new Date().toISOString(),
                            orders,
                            artworks,
                            bookings,
                            reviews,
                            shopItems,
                            pressItems,
                            subscribers,
                            siteSettings: { queueTone, queueHy, queueEn, queueRu, promoCode, promoPercent },
                          };
                          const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
                          const url = URL.createObjectURL(blob);
                          const a = document.createElement('a');
                          a.href = url;
                          a.download = `atayanart-backup-${new Date().toISOString().slice(0, 10)}.json`;
                          a.click();
                          URL.revokeObjectURL(url);
                        }}
                        className="h-8 px-3 rounded-lg border border-[#6fa3e6]/30 bg-[#080f1e] text-xs font-medium text-[#7fb0f0] hover:border-[#d9a13b]/60 hover:text-[#ecc474]"
                      >
                        {lang === 'hy' ? 'Ներբեռնել JSON Backup' : lang === 'ru' ? 'Скачать JSON Backup' : 'Download JSON Backup'}
                      </button>
                    </div>
                    <p className="text-[11px] text-[#a6b0c3] tabular-nums">
                      {(() => {
                        try {
                          const views = JSON.parse(localStorage.getItem('ra_work_views') || '{}') as Record<string, number>;
                          const total = Object.values(views).reduce((s, n) => s + (Number(n) || 0), 0);
                          const top = Object.entries(views).sort((a, b) => Number(b[1]) - Number(a[1])).slice(0, 3);
                          const topStr = top.length > 0 ? top.map(([id, n]) => `#${id}: ${n}`).join(' · ') : '—';
                          return lang === 'hy'
                            ? `Այս բրաուզերում ընդամենը դիտումներ․ ${total} | Ամենաշատը․ ${topStr}`
                            : lang === 'ru'
                            ? `Просмотры в этом браузере: ${total} | Топ: ${topStr}`
                            : `Local browser artwork views: ${total} | Top: ${topStr}`;
                        } catch {
                          return '';
                        }
                      })()}
                    </p>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
