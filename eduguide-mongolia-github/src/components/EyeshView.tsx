import React from 'react';
import { ArrowRight, CheckCircle2, Globe, Info, XCircle } from 'lucide-react';
import { ADMISSION_TIMELINE, UNIVERSITIES } from '../data/eduguideData';
import { EyeshState, Lang, MainTab } from '../types';

import { EyeshTrophyDoodle } from './Doodles';

interface EyeshViewProps {
  lang: Lang;
  coreRaw: string;
  secRaw: string;
  eyesh: EyeshState;
  onChangeCore: (val: string) => void;
  onChangeSec: (val: string) => void;
  onApplyPreset: (core: number, sec: number) => void;
  onFilterEligible: () => void;
  onSelectTab: (tab: MainTab) => void;
}

const PRESETS = [
  { label: '450', core: 460, sec: 440 },
  { label: '520', core: 530, sec: 500 },
  { label: '620', core: 630, sec: 600 },
  { label: '720', core: 730, sec: 700 },
];

export const EyeshView: React.FC<EyeshViewProps> = ({
  lang,
  coreRaw,
  secRaw,
  eyesh,
  onChangeCore,
  onChangeSec,
  onApplyPreset,
  onFilterEligible,
  onSelectTab,
}) => {
  const isMn = lang === 'mn';
  const sortedUnis = [...UNIVERSITIES].sort((a, b) => a.threshold - b.threshold);
  const eligibleUnis =
    eyesh.valid && eyesh.weighted !== null
      ? sortedUnis.filter((u) => eyesh.weighted! >= u.threshold)
      : [];
  const barPct =
    eyesh.valid && eyesh.weighted !== null
      ? Math.max(0, Math.min(100, Math.round(((eyesh.weighted - 200) / 600) * 100)))
      : 0;

  return (
    <div className="animate-panel space-y-7">
      {/* Visual Editorial Header Banner */}
      <section className="overflow-hidden rounded-3xl border border-[#DFE6F2] bg-white shadow-[0_6px_24px_-10px_rgba(37,99,235,0.12)]">
        <div className="grid grid-cols-1 items-stretch md:grid-cols-12">
          <div className="flex flex-col justify-between p-6 sm:p-7 md:col-span-7">
            <div>
              <p className="text-[12px] font-bold text-[#F9603E]">
                {isMn
                  ? 'БҮТ-ийн жишиг томьёо · Суурь 70% + Дагалдах 30%'
                  : 'EEC Weighted Formula · 70% Core + 30% Secondary'}
              </p>
              <h1 className="mt-1.5 font-serif text-[26px] font-extrabold text-[#111B33] sm:text-[32px]">
                {isMn ? 'ЭЕШ босго онооны тооцоолуур' : 'EYESH Score & Threshold Calculator'}
              </h1>
              <p className="mt-2 text-[14px] leading-relaxed text-[#5A6B86]">
                {isMn
                  ? 'Шалгалтын оноогоо гулсуулж тохируулаад аль их сургуульд тэнцэж буйгаа шууд шалгаарай.'
                  : 'Adjust your scaled exam scores to instantly see how you measure against 15 university cutoffs.'}
              </p>
            </div>
            <div className="mt-5">
              <button
                type="button"
                onClick={() => onSelectTab('equivalency')}
                className="inline-flex items-center gap-2 rounded-xl border border-[#DCE4F2] bg-[#F7FAFF] px-4 py-2 text-[13px] font-bold text-[#111B33] transition-colors hover:border-[#2563EB] hover:text-[#2563EB] whitespace-nowrap"
              >
                <Globe className="h-4 w-4 text-[#2563EB]" />
                {isMn ? 'IELTS / SAT оноо дүйцүүлэх' : 'Convert IELTS / SAT'}
              </button>
            </div>
          </div>
          <div className="flex min-h-[190px] items-center justify-center overflow-hidden border-t border-[#E7EDF7] bg-[#FFFDF7] p-2 md:col-span-5 md:border-l md:border-t-0">
            <EyeshTrophyDoodle className="h-full max-h-[210px] w-full" />
          </div>
        </div>
      </section>

      {/* Interactive Split */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Input Controls */}
        <div className="rounded-2xl border border-[#DFE6F2] bg-white p-6 shadow-[0_2px_12px_-4px_rgba(17,27,51,0.06)] sm:p-7 lg:col-span-6">
          <h2 className="text-[16px] font-bold text-[#111B33]">
            {isMn ? 'Шалгалтын оноогоо оруулна уу' : 'Enter Your Subject Scores'}
          </h2>
          <p className="mt-1 text-[13px] text-[#5A6B86]">
            {isMn
              ? '200–800 хоорондох хэмжээст оноогоо бичих эсвэл гулсуураар тохируулна уу.'
              : 'Type or drag sliders for scaled scores between 200 and 800.'}
          </p>

          <div className="mt-6 space-y-6">
            <div>
              <div className="flex items-center justify-between">
                <label htmlFor="eyesh-core" className="text-[13.5px] font-bold text-[#1E293B]">
                  {isMn ? 'Суурь хичээл (70%)' : 'Core Subject (70%)'}
                </label>
                <input
                  id="eyesh-core"
                  type="number"
                  min={200}
                  max={800}
                  step={1}
                  value={coreRaw}
                  onChange={(e) => onChangeCore(e.target.value)}
                  className="w-24 rounded-xl border border-[#DCE4F2] bg-[#F5F8FD] px-3 py-1.5 text-right font-mono text-[15px] font-bold text-[#111B33] tabular-nums focus:border-[#2563EB] focus:bg-white focus:outline-none"
                />
              </div>
              <input
                type="range"
                min={200}
                max={800}
                step={5}
                value={Math.max(200, Math.min(800, eyesh.core || 200))}
                onChange={(e) => onChangeCore(e.target.value)}
                aria-label={isMn ? 'Суурь хичээлийн оноо гулсуур' : 'Core subject score slider'}
                className="edu-slider mt-3 w-full"
              />
              <div className="mt-1 flex justify-between font-mono text-[11px] text-[#8A99B2] tabular-nums">
                <span>200</span>
                <span>500</span>
                <span>800</span>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label htmlFor="eyesh-sec" className="text-[13.5px] font-bold text-[#1E293B]">
                  {isMn ? 'Дагалдах хичээл (30%)' : 'Secondary Subject (30%)'}
                </label>
                <input
                  id="eyesh-sec"
                  type="number"
                  min={200}
                  max={800}
                  step={1}
                  value={secRaw}
                  onChange={(e) => onChangeSec(e.target.value)}
                  className="w-24 rounded-xl border border-[#DCE4F2] bg-[#F5F8FD] px-3 py-1.5 text-right font-mono text-[15px] font-bold text-[#111B33] tabular-nums focus:border-[#2563EB] focus:bg-white focus:outline-none"
                />
              </div>
              <input
                type="range"
                min={200}
                max={800}
                step={5}
                value={Math.max(200, Math.min(800, eyesh.sec || 200))}
                onChange={(e) => onChangeSec(e.target.value)}
                aria-label={isMn ? 'Дагалдах хичээлийн оноо гулсуур' : 'Secondary subject score slider'}
                className="edu-slider mt-3 w-full"
              />
              <div className="mt-1 flex justify-between font-mono text-[11px] text-[#8A99B2] tabular-nums">
                <span>200</span>
                <span>500</span>
                <span>800</span>
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-[#EEF2FA] pt-5">
            <span className="text-[12px] font-semibold text-[#64748B]">
              {isMn ? 'Жишиг оноо:' : 'Quick presets:'}
            </span>
            {PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => onApplyPreset(p.core, p.sec)}
                className="rounded-lg border border-[#DCE4F2] bg-[#F5F8FD] px-2.5 py-1 font-mono text-[12px] font-bold text-[#1E293B] tabular-nums transition-colors hover:border-[#2563EB] hover:bg-[#2563EB] hover:text-white"
              >
                {p.label}
              </button>
            ))}
          </div>

          {!eyesh.valid && (
            <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-[12.5px] font-medium text-red-700">
              {isMn
                ? 'Суурь болон дагалдах оноо 200–800 хооронд бүхэл тоо байх ёстой.'
                : 'Core and secondary scores must be whole numbers between 200 and 800.'}
            </div>
          )}
        </div>

        {/* Live Result & Threshold Gauge */}
        <div className="flex flex-col justify-between rounded-2xl border border-[#DFE6F2] bg-white p-6 shadow-[0_2px_12px_-4px_rgba(17,27,51,0.06)] sm:p-7 lg:col-span-6">
          <div>
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="text-[12px] font-semibold text-[#5A6B86]">
                  {isMn ? 'Жигнэсэн ЭЕШ оноо' : 'Weighted EYESH Score'}
                </div>
                <div className="mt-1 flex items-baseline gap-2">
                  <span className="font-serif text-[44px] font-extrabold leading-none text-[#2563EB] tabular-nums">
                    {eyesh.valid && eyesh.weighted !== null ? eyesh.weighted : '—'}
                  </span>
                  <span className="font-mono text-[15px] text-[#8A99B2]">/ 800</span>
                </div>
              </div>

              <div className="text-right">
                <div className="text-[12px] font-semibold text-[#5A6B86]">
                  {isMn ? 'Тэнцэх сургууль' : 'Eligible Schools'}
                </div>
                <div
                  className={`mt-1 font-mono text-[24px] font-bold tabular-nums ${
                    eligibleUnis.length > 0 ? 'text-[#0CA678]' : 'text-red-600'
                  }`}
                >
                  {eligibleUnis.length} / {UNIVERSITIES.length}
                </div>
              </div>
            </div>

            <div className="mt-5">
              <div className="h-3 w-full overflow-hidden rounded-full bg-[#E6EDF8]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#2563EB] to-[#0CA678] transition-all duration-200"
                  style={{ width: `${barPct}%` }}
                />
              </div>
              <div className="mt-1.5 flex justify-between font-mono text-[11px] text-[#8A99B2] tabular-nums">
                <span>200</span>
                <span>440 ({isMn ? 'Улсын босго' : 'Public min'})</span>
                <span>550 (GMIT)</span>
                <span>700 (KAIST)</span>
              </div>
            </div>

            <div className="mt-6 border-t border-[#EEF2FA] pt-5">
              <div className="mb-3 text-[12.5px] font-bold text-[#1E293B]">
                {isMn ? 'Гол сургуулиудын босготой харьцуулбал' : 'Benchmark Against Key Universities'}
              </div>
              <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-[13px] sm:grid-cols-3">
                {['mnuac', 'must', 'num', 'ufe', 'mnums', 'gmit', 'kaist'].map((id) => {
                  const u = UNIVERSITIES.find((item) => item.id === id);
                  if (!u) return null;
                  const pass = eyesh.valid && eyesh.weighted !== null && eyesh.weighted >= u.threshold;
                  return (
                    <div key={u.id} className="flex items-center justify-between py-1">
                      <span className="flex items-center gap-1.5 truncate font-semibold text-[#1E293B]">
                        {pass ? (
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#0CA678]" />
                        ) : (
                          <XCircle className="h-3.5 w-3.5 shrink-0 text-[#CBD5E1]" />
                        )}
                        <span className="truncate">{isMn ? u.short_mn : u.short_en}</span>
                      </span>
                      <span className="font-mono text-[12px] text-[#5A6B86] tabular-nums">
                        {u.threshold}+
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-3 border-t border-[#EEF2FA] pt-4">
            <button
              type="button"
              onClick={onFilterEligible}
              disabled={!eyesh.valid}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2.5 text-[13.5px] font-bold text-white shadow-sm shadow-blue-600/20 transition-colors hover:bg-[#1D4ED8] disabled:opacity-40 whitespace-nowrap"
            >
              {isMn ? 'Тэнцэх сургуулиудыг шүүх' : 'Filter Eligible Universities'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Admission Calendar & Reference Disclaimer */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#DFE6F2] bg-white p-6 shadow-[0_2px_12px_-4px_rgba(17,27,51,0.05)] lg:col-span-8">
          <h2 className="font-serif text-[18px] font-bold text-[#111B33]">
            {isMn ? '2026–2027 элсэлтийн үндсэн цаглабар' : '2026–2027 Key Admission Timeline'}
          </h2>
          <div className="mt-4 divide-y divide-[#EEF2FA]">
            {ADMISSION_TIMELINE.map((ev) => (
              <div key={ev.title_en} className="grid grid-cols-1 gap-1 py-3.5 sm:grid-cols-12 sm:gap-4">
                <div className="font-mono text-[12px] font-bold text-[#2563EB] sm:col-span-4">
                  {isMn ? ev.date_mn : ev.date_en}
                </div>
                <div className="sm:col-span-8">
                  <div className="text-[14px] font-bold text-[#111B33]">
                    {isMn ? ev.title_mn : ev.title_en}
                  </div>
                  <p className="mt-0.5 text-[13px] text-[#5A6B86]">{isMn ? ev.desc_mn : ev.desc_en}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-[#DFE6F2] bg-[#FAFBFD] p-6 lg:col-span-4">
          <div>
            <div className="flex items-center gap-2 text-[14px] font-bold text-[#111B33]">
              <Info className="h-4 w-4 text-[#2563EB]" />
              {isMn ? 'Мэдээллийн эх сурвалж' : 'Reference Notice'}
            </div>
            <p className="mt-2.5 text-[13px] leading-relaxed text-[#5A6B86]">
              {isMn
                ? 'Энэхүү портал нь мэдээлэл лавлагааны хөтөч бөгөөд сургууль бүрийн факультет, хөтөлбөрөөс хамааран босго оноо ба төлбөр жил бүр шинэчлэгддэг. Эцсийн журмыг албан ёсны сайтаас нь заавал шалгана уу.'
                : "This portal is an informational guide. Exact EYESH cutoffs and tuition fees vary by faculty and update annually—always verify final rules on each university's official portal."}
            </p>
          </div>
          <div className="mt-5 border-t border-[#E3EAF5] pt-3 font-mono text-[11.5px] text-[#7B8CA6]">
            {isMn ? 'Шинэчилсэн: 2026 оны хавар' : 'Updated: Spring 2026'}
          </div>
        </div>
      </div>
    </div>
  );
};
