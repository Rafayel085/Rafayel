import React, { useMemo, useState } from 'react';
import {
  computeEstimate,
  formatAMD,
  Lang,
  PRICING_DATA,
  UI_TEXT,
} from '../data/portfolioData';

interface CalculatorAndPricingProps {
  lang: Lang;
  onSendPreset: (type: string, text: string) => void;
}

export const CalculatorAndPricing: React.FC<CalculatorAndPricingProps> = ({
  lang,
  onSendPreset,
}) => {
  const t = UI_TEXT[lang];
  const prices = PRICING_DATA[lang];

  const [width, setWidth] = useState(12);
  const [height, setHeight] = useState(3);
  const [surface, setSurface] = useState('wall');
  const [detail, setDetail] = useState('medium');

  const area = useMemo(() => Math.max(0.5, width || 0) * Math.max(0.5, height || 0), [width, height]);
  const estimate = useMemo(() => computeEstimate(area, detail), [area, detail]);

  const surfaceLabel =
    surface === 'garage' ? t.optSurfGarage : surface === 'panel' ? t.optSurfPanel : t.optSurfWall;
  const detailLabel =
    detail === 'basic' ? t.optDetBasic : detail === 'high' ? t.optDetHigh : t.optDetMed;

  const summaryNote =
    lang === 'en'
      ? `Estimated area ${area.toFixed(1)} m² (${width}m × ${height}m). Approximate range based on detail & volume; final quote confirmed after inspecting the surface.`
      : lang === 'ru'
      ? `Расчётная площадь ${area.toFixed(1)} м² (${width} м × ${height} м). Ориентировочный диапазон с учётом детализации и объёма; точная цена уточняется после осмотра поверхности.`
      : `Հաշվարկված մակերեսը՝ ${area.toFixed(1)} քմ (${width}մ × ${height}մ)։ Կողմնորոշիչ արժեք՝ ըստ բարդության ու ծավալի։ Վերջնական գինը ճշտվում է մակերեսը տեսնելուց հետո։`;

  const handleTransferEstimate = () => {
    const areaText = `${area.toFixed(1)} ${t.unitArea}`;
    const rangeText = `${formatAMD(estimate.min)} – ${formatAMD(estimate.max)} ${t.unitCurr}`;
    onSendPreset('mural', `${areaText} (${surfaceLabel}, ${detailLabel}, ${t.approx} ${rangeText}) — `);
  };

  return (
    <section id="calculator" className="scroll-mt-24 py-16 md:py-20 border-t border-[#6fa3e6]/15">
      <div className="mb-10 max-w-2xl">
        <h2 className="font-[var(--font-display)] text-2xl sm:text-3xl font-semibold tracking-tight text-[#f4f2ed]">
          {t.calcHeading}
        </h2>
        <p className="mt-3 text-[15px] text-[#a6b0c3] leading-relaxed">{t.calcSub}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        {/* Estimator */}
        <div className="flex flex-col rounded-2xl border border-[#6fa3e6]/22 bg-[#0d172a]/90 p-6 sm:p-7">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
            <label className="flex flex-col gap-1.5 text-xs text-[#a6a29a]">
              <span>{t.lblCalcW}</span>
              <input
                type="number"
                min={0.5}
                max={300}
                step={0.5}
                value={width}
                onChange={(e) => setWidth(Number(e.target.value))}
                className="h-11 px-3.5 rounded-lg bg-[#0b0b0d] border border-white/[0.12] text-sm text-[#f3f1ec] tabular-nums focus:outline-none focus:border-[#d9a13b]"
              />
            </label>

            <label className="flex flex-col gap-1.5 text-xs text-[#a6a29a]">
              <span>{t.lblCalcH}</span>
              <input
                type="number"
                min={0.5}
                max={50}
                step={0.5}
                value={height}
                onChange={(e) => setHeight(Number(e.target.value))}
                className="h-11 px-3.5 rounded-lg bg-[#0b0b0d] border border-white/[0.12] text-sm text-[#f3f1ec] tabular-nums focus:outline-none focus:border-[#d9a13b]"
              />
            </label>

            <label className="flex flex-col gap-1.5 text-xs text-[#a6a29a]">
              <span>{t.lblCalcS}</span>
              <select
                value={surface}
                onChange={(e) => setSurface(e.target.value)}
                className="h-11 px-3 rounded-lg bg-[#0b0b0d] border border-white/[0.12] text-sm text-[#f3f1ec] focus:outline-none focus:border-[#d9a13b]"
              >
                <option value="wall">{t.optSurfWall}</option>
                <option value="garage">{t.optSurfGarage}</option>
                <option value="panel">{t.optSurfPanel}</option>
              </select>
            </label>

            <label className="flex flex-col gap-1.5 text-xs text-[#a6a29a]">
              <span>{t.lblCalcD}</span>
              <select
                value={detail}
                onChange={(e) => setDetail(e.target.value)}
                className="h-11 px-3 rounded-lg bg-[#0b0b0d] border border-white/[0.12] text-sm text-[#f3f1ec] focus:outline-none focus:border-[#d9a13b]"
              >
                <option value="basic">{t.optDetBasic}</option>
                <option value="medium">{t.optDetMed}</option>
                <option value="high">{t.optDetHigh}</option>
              </select>
            </label>
          </div>

          <div className="mt-auto pt-6 border-t border-white/[0.08] space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div className="text-2xl font-semibold text-[#d9a13b] tabular-nums">
                {area.toFixed(1)} {t.unitArea}
              </div>
              <div className="text-xl font-semibold text-[#f3f1ec] tabular-nums">
                {formatAMD(estimate.min)} – {formatAMD(estimate.max)} {t.unitCurr}
              </div>
            </div>
            <p className="text-xs text-[#a6a29a] leading-relaxed">{summaryNote}</p>
            <button
              type="button"
              onClick={handleTransferEstimate}
              className="w-full sm:w-auto h-10 px-5 rounded-lg bg-[#d9a13b] text-[#0b0b0d] text-sm font-medium hover:bg-[#e9bf6c] transition-colors"
            >
              {t.calcToForm}
            </button>
          </div>
        </div>

        {/* Indicative Price Guide */}
        <div className="flex flex-col rounded-2xl border border-[#6fa3e6]/22 bg-[#0d172a]/90 p-6 sm:p-7 gap-6">
          <div>
            <h3 className="text-lg font-semibold text-[#f3f1ec]">{t.priceGuideTitle}</h3>
            <p className="mt-1 text-sm text-[#a6a29a]">{t.priceGuideSub}</p>
          </div>

          <div>
            <p className="text-xs font-medium text-[#d9a13b] mb-2">{t.pgMuralTitle}</p>
            <div className="divide-y divide-white/[0.07] border-y border-white/[0.07]">
              {prices.murals.map((row) => (
                <button
                  key={row.title}
                  type="button"
                  onClick={() => onSendPreset(row.type, row.msg)}
                  className="w-full py-3 flex items-center justify-between gap-4 text-left hover:bg-white/[0.03] px-1 transition-colors"
                >
                  <div>
                    <div className="text-sm font-medium text-[#f3f1ec]">{row.title}</div>
                    <div className="text-xs text-[#858179]">{row.sub}</div>
                  </div>
                  <span className="text-sm font-semibold text-[#d9a13b] tabular-nums whitespace-nowrap">
                    {row.price}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs font-medium text-[#d9a13b] mb-2">{t.pgPortraitTitle}</p>
            <div className="divide-y divide-white/[0.07] border-y border-white/[0.07]">
              {prices.portraits.map((row) => (
                <button
                  key={row.title}
                  type="button"
                  onClick={() => onSendPreset(row.type, row.msg)}
                  className="w-full py-3 flex items-center justify-between gap-4 text-left hover:bg-white/[0.03] px-1 transition-colors"
                >
                  <div>
                    <div className="text-sm font-medium text-[#f3f1ec]">{row.title}</div>
                    <div className="text-xs text-[#858179]">{row.sub}</div>
                  </div>
                  <span className="text-sm font-semibold text-[#d9a13b] tabular-nums whitespace-nowrap">
                    {row.price}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <p className="text-xs text-[#858179] mt-auto">{t.priceFootnote}</p>
        </div>
      </div>
    </section>
  );
};
