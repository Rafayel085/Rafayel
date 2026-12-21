import React, { useState } from 'react';
import { Calculator, MapPin, Ruler } from 'lucide-react';
import { KAJARAN_SPOTS, Lang, WORKS } from '../data/portfolioData';

interface ScaleAndCoverageProps {
  lang: Lang;
  onApplySize?: (w: number, h: number) => void;
}

const COPY = {
  hy: {
    scaleTitle: 'Մասշտաբը մարդու հասակի հետ',
    scaleSub: 'Շարժիր չափսերը և տես՝ իրականում ինչ մեծության է որմնանկարը 175 սմ հասակով մարդու կողքին։',
    width: 'Լայնություն',
    height: 'Բարձրություն',
    humanLabel: '1.75 մ',
    area: 'Մակերես',
    covTitle: 'Ու՞ր են իմ աշխատանքները',
    covSub: 'Քաջարանի փողոցներից մինչև Հայաստանի այլ քաղաքներ և մասնավոր հավաքածուներ։',
    muralCount: 'Որմնանկարներ և վայրեր',
    portraitCount: 'Մատիտ/Stippling դիմանկարներ',
    estArea: 'Մոտավոր ընդհանուր մակերես',
    yearsActive: 'Ակտիվ տարիներ',
    cityKajaran: 'Քաջարան, Սյունիք',
    cityKajaranNote: 'Բացօթյա մայթեր, ավտոտնակներ և հանրային պատեր',
    cityArmenia: 'Երևան, Կապան, մարզեր',
    cityArmeniaNote: 'Դիմանկարների առաքում և պատվերով որմնանկարներ',
    cityWorld: 'Միջազգային պատվերներ',
    cityWorldNote: 'Դիմանկարների ուղարկում պաշտպանիչ տուբուսով',
  },
  en: {
    scaleTitle: 'Mural Scale vs. Human Height',
    scaleSub: 'Adjust the wall size to see how massive a mural feels beside a 175 cm tall person.',
    width: 'Width',
    height: 'Height',
    humanLabel: '1.75 m',
    area: 'Area',
    covTitle: 'Where My Works Are',
    covSub: 'From Kajaran streets to cities across Armenia and private collections abroad.',
    muralCount: 'Murals & Mapped Spots',
    portraitCount: 'Pencil & Stippling Portraits',
    estArea: 'Est. Painted Surface',
    yearsActive: 'Active Years',
    cityKajaran: 'Kajaran, Syunik',
    cityKajaranNote: 'Sidewalks, garages, and outdoor public walls',
    cityArmenia: 'Yerevan, Kapan & Regions',
    cityArmeniaNote: 'Commissioned walls & portrait delivery nationwide',
    cityWorld: 'Worldwide Delivery',
    cityWorldNote: 'Original portraits shipped in protective tubes',
  },
  ru: {
    scaleTitle: 'Масштаб рядом с человеком',
    scaleSub: 'Двигайте ползунки, чтобы увидеть реальный размер мурала рядом с человеком ростом 175 см.',
    width: 'Ширина',
    height: 'Высота',
    humanLabel: '1.75 м',
    area: 'Площадь',
    covTitle: 'Где находятся мои работы',
    covSub: 'От улиц Каджарана до городов Армении и частных коллекций.',
    muralCount: 'Муралы и точки на карте',
    portraitCount: 'Портреты (карандаш / stippling)',
    estArea: 'Оценочная площадь росписи',
    yearsActive: 'Активные годы',
    cityKajaran: 'Каджаран, Сюник',
    cityKajaranNote: 'Уличные тротуары, гаражи и общественные стены',
    cityArmenia: 'Ереван, Капан и регионы',
    cityArmeniaNote: 'Роспись под заказ и доставка портретов по стране',
    cityWorld: 'Международная доставка',
    cityWorldNote: 'Оригиналы портретов в защитном тубусе',
  },
} as const;

export const ScaleAndCoverage: React.FC<ScaleAndCoverageProps> = ({ lang, onApplySize }) => {
  const t = COPY[lang];
  const [wallW, setWallW] = useState(8);
  const [wallH, setWallH] = useState(3.5);

  // Visual scaling inside a 320×170 viewport (meters → pixels)
  const maxMetersH = Math.max(wallH, 2.2) + 0.8;
  const maxMetersW = Math.max(wallW, 3) + 2.6;
  const pxPerMeter = Math.min(280 / maxMetersW, 136 / maxMetersH);

  const wPx = wallW * pxPerMeter;
  const hPx = wallH * pxPerMeter;
  const humanH = 1.75 * pxPerMeter;
  const humanW = Math.max(10, humanH * 0.34);

  const muralWorks = Math.max(KAJARAN_SPOTS.length, WORKS.filter((w) => w.category === 'mural').length);
  const portraitWorks = WORKS.filter((w) => w.category === 'drawing').length;
  const areaVal = (wallW * wallH).toFixed(1);

  return (
    <section className="py-12 md:py-16 border-t border-[#6fa3e6]/15">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        {/* Human Scale Comparison */}
        <div className="luminous-card rounded-2xl border border-[#6fa3e6]/24 bg-[#0d172a]/90 p-5 sm:p-6 flex flex-col gap-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="font-display text-lg sm:text-xl font-semibold text-[#f4f2ed] flex items-center gap-2">
                <Ruler className="w-4 h-4 text-[#ecc474]" />
                {t.scaleTitle}
              </h3>
              <p className="mt-1 text-xs sm:text-sm text-[#a6b0c3] leading-relaxed">{t.scaleSub}</p>
            </div>
            <span className="text-xs font-semibold text-[#ecc474] tabular-nums whitespace-nowrap shrink-0">
              {areaVal} m²
            </span>
          </div>

          <div className="relative rounded-xl border border-[#6fa3e6]/18 bg-[#080f1e] p-3 flex items-end justify-center min-h-[190px] overflow-hidden">
            <svg
              viewBox="0 0 320 164"
              className="w-full h-auto max-h-[175px]"
              role="img"
              aria-label={`${wallW}m by ${wallH}m mural next to 1.75m person`}
            >
              {/* Ground baseline */}
              <line x1="12" y1="146" x2="308" y2="146" stroke="rgba(111,163,230,0.35)" strokeWidth="1" />

              {/* Scaled mural wall */}
              <g transform={`translate(${(320 - (wPx + humanW + 18)) / 2}, ${146 - hPx})`}>
                <defs>
                  <linearGradient id="muralScaleGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="rgba(235,178,66,0.38)" />
                    <stop offset="100%" stopColor="rgba(45,98,181,0.48)" />
                  </linearGradient>
                </defs>
                <rect
                  x="0"
                  y="0"
                  width={wPx}
                  height={hPx}
                  rx="3"
                  fill="url(#muralScaleGrad)"
                  stroke="rgba(236,194,102,0.75)"
                  strokeWidth="1.4"
                />
                <text
                  x={wPx / 2}
                  y={hPx / 2 + 4}
                  textAnchor="middle"
                  fill="#fff8eb"
                  fontSize="11"
                  fontWeight="600"
                >
                  {wallW}m × {wallH}m
                </text>

                {/* Human silhouette (1.75m) */}
                <g transform={`translate(${wPx + 18}, ${hPx - humanH})`}>
                  <circle cx={humanW / 2} cy={humanH * 0.1} r={humanH * 0.085} fill="#7fb0f0" />
                  <path
                    d={`M ${humanW * 0.15} ${humanH * 0.24} L ${humanW * 0.85} ${humanH * 0.24} L ${humanW * 0.78} ${humanH * 0.62} L ${humanW * 0.7} ${humanH} L ${humanW * 0.54} ${humanH} L ${humanW * 0.5} ${humanH * 0.65} L ${humanW * 0.46} ${humanH} L ${humanW * 0.3} ${humanH} L ${humanW * 0.22} ${humanH * 0.62} Z`}
                    fill="#7fb0f0"
                    opacity="0.92"
                  />
                  <text
                    x={humanW / 2}
                    y={-6}
                    textAnchor="middle"
                    fill="#9ec5ff"
                    fontSize="9.5"
                    fontWeight="500"
                  >
                    {t.humanLabel}
                  </text>
                </g>
              </g>
            </svg>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <label className="flex flex-col gap-1.5 text-[#a6b0c3]">
              <span className="flex justify-between">
                <span>{t.width}</span>
                <span className="text-[#f4f2ed] font-semibold tabular-nums">{wallW} m</span>
              </span>
              <input
                type="range"
                min={2}
                max={24}
                step={0.5}
                value={wallW}
                onChange={(e) => setWallW(Number(e.target.value))}
                className="accent-[#d9a13b]"
              />
            </label>
            <label className="flex flex-col gap-1.5 text-[#a6b0c3]">
              <span className="flex justify-between">
                <span>{t.height}</span>
                <span className="text-[#f4f2ed] font-semibold tabular-nums">{wallH} m</span>
              </span>
              <input
                type="range"
                min={1.8}
                max={10}
                step={0.2}
                value={wallH}
                onChange={(e) => setWallH(Number(e.target.value))}
                className="accent-[#d9a13b]"
              />
            </label>
          </div>

          {onApplySize && (
            <button
              type="button"
              onClick={() => onApplySize(wallW, wallH)}
              className="mt-auto inline-flex items-center justify-center gap-2 h-10 px-4 rounded-lg bg-[#d9a13b] text-[#fff8eb] text-xs font-semibold transition-colors"
            >
              <Calculator className="w-3.5 h-3.5" />
              {lang === 'hy'
                ? 'Հաշվել հենց այս չափսի գինը'
                : lang === 'ru'
                ? 'Рассчитать цену этого размера'
                : 'Calculate Price for This Size'}
            </button>
          )}
        </div>

        {/* Where My Works Are — Coverage Counter */}
        <div className="luminous-card rounded-2xl border border-[#6fa3e6]/24 bg-[#0d172a]/90 p-5 sm:p-6 flex flex-col gap-5">
          <div>
            <h3 className="font-display text-lg sm:text-xl font-semibold text-[#f4f2ed] flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#ecc474]" />
              {t.covTitle}
            </h3>
            <p className="mt-1 text-xs sm:text-sm text-[#a6b0c3] leading-relaxed">{t.covSub}</p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-[#6fa3e6]/18 bg-[#080f1e]/80 p-3.5">
              <div className="text-2xl font-semibold text-gold-blue tabular-nums">{muralWorks}+</div>
              <div className="mt-0.5 text-[11px] text-[#a6b0c3]">{t.muralCount}</div>
            </div>
            <div className="rounded-xl border border-[#6fa3e6]/18 bg-[#080f1e]/80 p-3.5">
              <div className="text-2xl font-semibold text-gold-blue tabular-nums">
                {portraitWorks}+
              </div>
              <div className="mt-0.5 text-[11px] text-[#a6b0c3]">{t.portraitCount}</div>
            </div>
            <div className="rounded-xl border border-[#6fa3e6]/18 bg-[#080f1e]/80 p-3.5">
              <div className="text-2xl font-semibold text-gold-blue tabular-nums">120+ m²</div>
              <div className="mt-0.5 text-[11px] text-[#a6b0c3]">{t.estArea}</div>
            </div>
            <div className="rounded-xl border border-[#6fa3e6]/18 bg-[#080f1e]/80 p-3.5">
              <div className="text-2xl font-semibold text-gold-blue tabular-nums">2023–26</div>
              <div className="mt-0.5 text-[11px] text-[#a6b0c3]">{t.yearsActive}</div>
            </div>
          </div>

          <ul className="mt-auto space-y-2.5 text-xs border-t border-[#6fa3e6]/14 pt-4">
            <li className="flex items-start justify-between gap-3">
              <span className="font-semibold text-[#ecc474] whitespace-nowrap">{t.cityKajaran}</span>
              <span className="text-[#a6b0c3] text-right">{t.cityKajaranNote}</span>
            </li>
            <li className="flex items-start justify-between gap-3">
              <span className="font-semibold text-[#7fb0f0] whitespace-nowrap">{t.cityArmenia}</span>
              <span className="text-[#a6b0c3] text-right">{t.cityArmeniaNote}</span>
            </li>
            <li className="flex items-start justify-between gap-3">
              <span className="font-semibold text-[#f4f2ed] whitespace-nowrap">{t.cityWorld}</span>
              <span className="text-[#a6b0c3] text-right">{t.cityWorldNote}</span>
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
};
