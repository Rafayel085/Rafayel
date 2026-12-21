import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  CalendarPlus,
  CheckCircle2,
  CloudSun,
  Compass,
  Download,
  Lock,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { KAJARAN_SPOTS, Lang, WORKS } from '../data/portfolioData';

interface CommunityAndArchiveProps {
  lang: Lang;
  onOpenLightbox: (workId: number) => void;
}

type TabKey = 'journal' | 'archive' | 'coa' | 'walk' | 'events' | 'album';

export const CommunityAndArchive: React.FC<CommunityAndArchiveProps> = ({
  lang,
  onOpenLightbox,
}) => {
  const [tab, setTab] = useState<TabKey>('journal');

  // Real free weather fetch for Kajaran (Open-Meteo, no key required)
  const [weather, setWeather] = useState<{ temp: number; wind: number; rain: boolean } | null>(null);
  useEffect(() => {
    fetch(
      'https://api.open-meteo.com/v1/forecast?latitude=39.15&longitude=46.16&current=temperature_2m,precipitation,wind_speed_10m'
    )
      .then((r) => r.json())
      .then((d) => {
        if (d?.current) {
          setWeather({
            temp: Math.round(d.current.temperature_2m),
            wind: Math.round(d.current.wind_speed_10m),
            rain: Number(d.current.precipitation) > 0,
          });
        }
      })
      .catch(() => {
        // fail gracefully when offline
      });
  }, []);

  // Scavenger hunt state
  const [foundSpots, setFoundSpots] = useState<string[]>(() => {
    try {
      const p = JSON.parse(localStorage.getItem('ra_qr_hunt') || '[]');
      return Array.isArray(p) ? p.map(String) : [];
    } catch {
      return [];
    }
  });

  const toggleSpot = (id: string) => {
    setFoundSpots((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        localStorage.setItem('ra_qr_hunt', JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  // COA checker & limited edition calculator
  const [coaCode, setCoaCode] = useState('');
  const [coaResult, setCoaResult] = useState<string | null>(null);
  const [editionSize, setEditionSize] = useState(25);
  const [editionNum, setEditionNum] = useState(1);

  // Private client album gate
  const [albumPass, setAlbumPass] = useState('');
  const [albumUnlocked, setAlbumUnlocked] = useState(false);

  const downloadIcsEvent = () => {
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//AtayanArt//Exhibition//EN',
      'BEGIN:VEVENT',
      'DTSTART:20270515T140000Z',
      'DTEND:20270515T170000Z',
      'SUMMARY:Rafayel Atayan — Portfolio & Exhibition Update',
      'DESCRIPTION:Check atayanart.com for upcoming murals and exhibition announcements.',
      'LOCATION:Armenia / Worldwide',
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'atayanart-exhibition-reminder.ics';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const downloadPressKitSummary = () => {
    const txt = [
      'RAFAYEL ATAYAN — PRESS & MEDIA KIT',
      'Website: https://atayanart.com',
      'Email: rafayelatayan2@gmail.com',
      'Location: Armenia (available for commissions worldwide).',
      'Disciplines: Exterior Street Murals, Pencil & Ink Stippling Portraits on Paper.',
      'Collaboration: Available worldwide (not only Armenia).',
      'Instagram / Telegram: @rafayel_008',
    ].join('\n');
    const blob = new Blob([txt], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Rafayel-Atayan-Press-Kit.txt';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const tabs: Array<{ id: TabKey; label: string; Icon: React.FC<{ className?: string }> }> = [
    { id: 'journal', label: lang === 'hy' ? 'Բլոգ և հավաքածուներ' : lang === 'ru' ? 'Блог и серии' : 'Journal', Icon: BookOpen },
    { id: 'archive', label: lang === 'hy' ? 'Էսքիզների արխիվ' : lang === 'ru' ? 'Архив' : 'Archive', Icon: Sparkles },
    { id: 'coa', label: lang === 'hy' ? 'Վկայական (COA)' : lang === 'ru' ? 'Сертификат COA' : 'COA & Edition', Icon: ShieldCheck },
    { id: 'walk', label: lang === 'hy' ? 'Զբոսանք և խաղ' : lang === 'ru' ? 'Маршрут и игра' : 'Art Walk', Icon: Compass },
    { id: 'events', label: lang === 'hy' ? 'Օրացույց և մամուլ' : lang === 'ru' ? 'Афиша и пресса' : 'Events & Press', Icon: CalendarPlus },
    { id: 'album', label: lang === 'hy' ? 'Փակ ալբոմ' : lang === 'ru' ? 'Закрытый альбом' : 'Private Album', Icon: Lock },
  ];

  const goodToPaint = weather ? !weather.rain && weather.temp >= 8 && weather.wind <= 28 : false;

  return (
    <section id="community" className="scroll-mt-24 py-16 md:py-20 border-t border-[#6fa3e6]/15 space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
        <div className="max-w-2xl">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#f4f2ed]">
            {lang === 'hy'
              ? 'Պատմություններ, արխիվ, երթուղի և բացօթյա եղանակ'
              : lang === 'ru'
              ? 'Журнал, архив, маршрут и погода'
              : 'Journal, Archive, Art Walk & Weather'}
          </h2>
        </div>
        {weather && (
          <div className="inline-flex items-center gap-2.5 px-3.5 py-2 rounded-xl border border-[#6fa3e6]/24 bg-[#0d172a]/90 text-xs self-start">
            <CloudSun className="w-4 h-4 text-[#ecc474]" />
            <span className="text-[#f4f2ed] font-semibold tabular-nums">{weather.temp}°C</span>
            <span className="text-[#8f9cb5] tabular-nums">{weather.wind} km/h</span>
            <span className={goodToPaint ? 'text-emerald-300 font-medium' : 'text-amber-200 font-medium'}>
              · {goodToPaint
                ? lang === 'hy' ? 'Հարմար է նկարելու' : lang === 'ru' ? 'Можно писать' : 'Good to paint'
                : lang === 'hy' ? 'Զգույշ եղանակ' : lang === 'ru' ? 'Погода для паузы' : 'Pause outdoor work'}
            </span>
          </div>
        )}
      </div>

      <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#0d172a] border border-[#6fa3e6]/22">
        {tabs.map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
              tab === id ? 'bg-[#2d62b5] text-[#f4f2ed]' : 'text-[#a6b0c3] hover:text-[#f4f2ed]'
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
            <span>{label}</span>
          </button>
        ))}
      </div>

      <div className="luminous-card rounded-2xl border border-[#6fa3e6]/24 bg-[#0d172a]/90 p-5 sm:p-7">
        {tab === 'journal' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-xs">
            {[
              {
                tag: lang === 'hy' ? 'Նկարչական ընթացք' : lang === 'ru' ? 'Процесс создания' : 'Studio Process',
                title: lang === 'hy' ? 'Ինչպես է ծնվում որմնանկարը' : lang === 'ru' ? 'Как рождается мурал' : 'How a Mural Comes to Life',
                body:
                  lang === 'hy'
                    ? 'Սկզբում պատի չափագրում և էսքիզի հաստատում, ապա գծանշում, շերտ առ շերտ գունավորում և պաշտպանիչ ծածկույթ՝ դիմացկուն արդյունքի համար։'
                    : lang === 'ru'
                    ? 'Сначала замер стены и утверждение эскиза, затем разметка, послойная роспись и защитное покрытие для долговечности.'
                    : 'From wall measurement and concept sketch approval to layered outdoor pigments and a protective finish.',
              },
              {
                tag: lang === 'hy' ? 'Սեզոնային հավաքածու' : lang === 'ru' ? 'Сезонная серия' : 'Seasonal Collection',
                title: lang === 'hy' ? 'Սյունիք և Հիշատակի գրաֆիկա' : lang === 'ru' ? 'Сюник и памятная графика' : 'Syunik Heritage & Memorials',
                body:
                  lang === 'hy'
                    ? 'Դիմանկարներ թղթի վրա՝ մատիտով և stippling տեխնիկայով, ինչպես նաև հանրային որմնանկարներ Քաջարանի փողոցներում։'
                    : lang === 'ru'
                    ? 'Портреты карандашом и в технике stippling на бумаге, а также уличные муралы в Каджаране.'
                    : 'Archival graphite and ink stippling portraits paired with outdoor Syunik mural work.',
              },
              {
                tag: lang === 'hy' ? 'Միջազգային համագործակցություն' : lang === 'ru' ? 'Мировое сотрудничество' : 'Worldwide Reach',
                title: lang === 'hy' ? 'Աշխատում եմ ոչ միայն Հայաստանում' : lang === 'ru' ? 'Сотрудничество по всему миру' : 'Open Globally',
                body:
                  lang === 'hy'
                    ? 'Պատրաստ եմ ստեղծագործական համագործակցության աշխարհի ցանկացած կետից՝ դիմանկարներ, բրենդային գաղափարներ և ապագա որմնանկարներ։'
                    : lang === 'ru'
                    ? 'Готов к творческому сотрудничеству с клиентами и брендами из любой страны мира.'
                    : 'Ready to collaborate with collectors, brands, and creative spaces everywhere — not only Armenia.',
              },
            ].map((post) => (
              <article key={post.title} className="rounded-xl border border-[#6fa3e6]/18 bg-[#080f1e]/80 p-5 space-y-2.5">
                <p className="text-[11px] font-medium text-[#ecc474]">{post.tag}</p>
                <h3 className="font-display text-base font-semibold text-[#f4f2ed]">{post.title}</h3>
                <p className="text-[#a6b0c3] leading-relaxed">{post.body}</p>
              </article>
            ))}
          </div>
        )}

        {tab === 'archive' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 text-xs">
            {WORKS.slice(0, 3).map((w) => (
              <button
                key={w.id}
                type="button"
                onClick={() => onOpenLightbox(w.id)}
                className="text-left rounded-xl border border-[#6fa3e6]/18 bg-[#080f1e]/80 overflow-hidden hover:border-[#d9a13b]/55 transition-colors"
              >
                <div className="aspect-[16/10] bg-[#060b16] overflow-hidden">
                  <img
                    src={w.img}
                    alt={w[lang].shortLabel}
                    className="w-full h-full object-cover opacity-80 grayscale hover:grayscale-0 transition-all"
                  />
                </div>
                <div className="p-3.5">
                  <p className="text-[#ecc474] font-semibold">{w[lang].shortLabel}</p>
                  <p className="text-[#8f9cb5] mt-0.5">{w.year} · {w[lang].streetLabel}</p>
                </div>
              </button>
            ))}
          </div>
        )}

        {tab === 'coa' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
            <div className="space-y-3">
              <p className="font-semibold text-[#ecc474]">
                {lang === 'hy' ? 'Հեղինակային վկայականի (COA) ստուգում' : lang === 'ru' ? 'Проверка сертификата (COA)' : 'Certificate of Authenticity Check'}
              </p>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={coaCode}
                  onChange={(e) => setCoaCode(e.target.value)}
                  placeholder="RA-2026-001"
                  className="flex-1 h-9 px-3 rounded-lg bg-[#080f1e] border border-[#6fa3e6]/24 uppercase text-[#f4f2ed]"
                />
                <button
                  type="button"
                  onClick={() =>
                    setCoaResult(
                      coaCode.trim().toUpperCase().startsWith('RA-')
                        ? lang === 'hy'
                          ? `Սերիական կոդ ${coaCode.trim().toUpperCase()} — Ձևաչափը ճիշտ է։ Հաստատեք ստորագրված թղթային վկայականի հետ։`
                          : `Serial ${coaCode.trim().toUpperCase()} format is valid. Match with your signed paper certificate.`
                        : lang === 'hy'
                        ? 'Վկայականի կոդը սկսվում է RA- նշանով (օր․ RA-2026-001)։'
                        : 'COA serials begin with RA- (e.g. RA-2026-001).'
                    )
                  }
                  className="h-9 px-4 rounded-lg bg-[#2d62b5] text-[#f4f2ed] font-semibold"
                >
                  {lang === 'hy' ? 'Ստուգել' : lang === 'ru' ? 'Проверить' : 'Verify'}
                </button>
              </div>
              {coaResult && <p className="text-[#a6b0c3]">{coaResult}</p>}
            </div>

            <div className="space-y-3">
              <p className="font-semibold text-[#7fb0f0]">
                {lang === 'hy' ? 'Սահմանափակ տպաքանակի հաշվիչ' : lang === 'ru' ? 'Нумерация тиража' : 'Limited Edition Numbering'}
              </p>
              <div className="flex items-center gap-3">
                <input
                  type="number"
                  min={1}
                  max={editionSize}
                  value={editionNum}
                  onChange={(e) => setEditionNum(Math.max(1, Number(e.target.value)))}
                  className="w-20 h-9 px-3 rounded-lg bg-[#080f1e] border border-[#6fa3e6]/24 text-[#f4f2ed] tabular-nums"
                />
                <span className="text-[#8f9cb5]">/</span>
                <input
                  type="number"
                  min={1}
                  max={500}
                  value={editionSize}
                  onChange={(e) => setEditionSize(Math.max(1, Number(e.target.value)))}
                  className="w-20 h-9 px-3 rounded-lg bg-[#080f1e] border border-[#6fa3e6]/24 text-[#f4f2ed] tabular-nums"
                />
                <span className="text-[#ecc474] font-semibold tabular-nums">
                  {Math.max(0, editionSize - editionNum)} {lang === 'hy' ? 'մնաց' : lang === 'ru' ? 'осталось' : 'left'}
                </span>
              </div>
            </div>
          </div>
        )}

        {tab === 'walk' && (
          <div className="space-y-4 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-[#d6dce8]">
                {lang === 'hy'
                  ? `Քաջարանի արվեստի զբոսանք (~${KAJARAN_SPOTS.length * 10} րոպե) · Գտած կետեր՝ ${foundSpots.length}/${KAJARAN_SPOTS.length}`
                  : lang === 'ru'
                  ? `Арт-прогулка по Каджарану (~${KAJARAN_SPOTS.length * 10} мин) · Найдено: ${foundSpots.length}/${KAJARAN_SPOTS.length}`
                  : `Kajaran Art Walk (~${KAJARAN_SPOTS.length * 10} min) · Found ${foundSpots.length}/${KAJARAN_SPOTS.length} spots`}
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {KAJARAN_SPOTS.map((spot) => {
                const done = foundSpots.includes(spot.id);
                return (
                  <button
                    key={spot.id}
                    type="button"
                    onClick={() => toggleSpot(spot.id)}
                    className={`flex items-center justify-between gap-2 px-3.5 py-3 rounded-xl border text-left transition-colors ${
                      done
                        ? 'border-emerald-400/50 bg-emerald-500/12 text-emerald-100'
                        : 'border-[#6fa3e6]/20 bg-[#080f1e]/80 text-[#d6dce8] hover:border-[#d9a13b]'
                    }`}
                  >
                    <span className="truncate font-medium">{spot[lang].title}</span>
                    <CheckCircle2 className={`w-4 h-4 shrink-0 ${done ? 'text-emerald-300' : 'text-[#8f9cb5]/40'}`} />
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {tab === 'events' && (
          <div className="flex flex-wrap items-center justify-between gap-4 text-xs">
            <div className="space-y-1">
              <p className="text-sm font-semibold text-[#f4f2ed]">
                {lang === 'hy'
                  ? 'Առաջիկա ցուցահանդեսների և նոր նախագծերի օրացույց'
                  : lang === 'ru'
                  ? 'Анонсы будущих выставок и новых проектов'
                  : 'Upcoming Exhibition & Project Updates'}
              </p>
              <p className="text-[#a6b0c3]">
                {lang === 'hy'
                  ? 'Պահպանեք հիշեցումը Ձեր օրացույցում կամ ներբեռնեք մամուլի ամփոփ փաթեթը։'
                  : 'Save the reminder to your calendar or download the artist media brief.'}
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={downloadIcsEvent}
                className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-[#d9a13b] text-[#fff8eb] font-semibold"
              >
                <CalendarPlus className="w-3.5 h-3.5" />
                {lang === 'hy' ? 'Հիշեցում (.ics)' : lang === 'ru' ? 'В календарь (.ics)' : 'Add to Calendar'}
              </button>
              <button
                type="button"
                onClick={downloadPressKitSummary}
                className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg border border-[#6fa3e6]/30 text-[#7fb0f0] hover:border-[#d9a13b]"
              >
                <Download className="w-3.5 h-3.5" />
                {lang === 'hy' ? 'Մամուլի փաթեթ' : lang === 'ru' ? 'Пресс-кит' : 'Press Kit'}
              </button>
            </div>
          </div>
        )}

        {tab === 'album' && (
          <div className="max-w-md space-y-3 text-xs">
            {!albumUnlocked ? (
              <>
                <p className="text-[#d6dce8]">
                  {lang === 'hy'
                    ? 'Մուտքագրեք հաճախորդի անձնական գաղտնաբառը՝ փակ էսքիզների ալբոմը բացելու համար։'
                    : 'Enter your client passcode to unlock your private proofing album.'}
                </p>
                <div className="flex gap-2">
                  <input
                    type="password"
                    value={albumPass}
                    onChange={(e) => setAlbumPass(e.target.value)}
                    placeholder="ATAYAN"
                    className="flex-1 h-9 px-3 rounded-lg bg-[#080f1e] border border-[#6fa3e6]/24 text-[#f4f2ed]"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (albumPass.trim().toUpperCase() === 'ATAYAN') setAlbumUnlocked(true);
                    }}
                    className="h-9 px-4 rounded-lg bg-[#2d62b5] text-[#f4f2ed] font-semibold"
                  >
                    {lang === 'hy' ? 'Բացել' : lang === 'ru' ? 'Открыть' : 'Unlock'}
                  </button>
                </div>
              </>
            ) : (
              <p className="text-emerald-300 font-medium">
                {lang === 'hy'
                  ? 'Ալբոմը բացված է։ Պատվիրելուց հետո այստեղ տեղադրվում են Ձեր անհատական էսքիզների հղումները։'
                  : 'Private album unlocked. Personal commission sketch proofs are delivered here during active projects.'}
              </p>
            )}
          </div>
        )}
      </div>
    </section>
  );
};
