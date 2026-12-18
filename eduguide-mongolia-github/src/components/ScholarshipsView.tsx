import React from 'react';
import { Check, ExternalLink, Lightbulb } from 'lucide-react';
import { SCHOLARSHIP_GUIDES } from '../data/eduguideData';
import { Lang } from '../types';

import { GlobalScholarshipDoodle } from './Doodles';

interface ScholarshipsViewProps {
  lang: Lang;
  guideFilter: 'all' | 'domestic' | 'intl';
  onSetGuideFilter: (f: 'all' | 'domestic' | 'intl') => void;
  activeGuideId: string;
  onSelectGuide: (id: string) => void;
  docChecks: Record<string, number[]>;
  onToggleDocCheck: (guideId: string, idx: number) => void;
}

export const ScholarshipsView: React.FC<ScholarshipsViewProps> = ({
  lang,
  guideFilter,
  onSetGuideFilter,
  activeGuideId,
  onSelectGuide,
  docChecks,
  onToggleDocCheck,
}) => {
  const isMn = lang === 'mn';
  const domesticCount = SCHOLARSHIP_GUIDES.filter((g) => g.category === 'domestic').length;
  const intlCount = SCHOLARSHIP_GUIDES.filter((g) => g.category === 'intl').length;

  const visibleGuides = SCHOLARSHIP_GUIDES.filter(
    (g) => guideFilter === 'all' || g.category === guideFilter
  );

  const activeGuide =
    visibleGuides.find((g) => g.id === activeGuideId) ||
    visibleGuides[0] ||
    SCHOLARSHIP_GUIDES[0];

  const steps = isMn ? activeGuide.steps_mn : activeGuide.steps_en;
  const docs = isMn ? activeGuide.docs_mn : activeGuide.docs_en;
  const checkedArr = Array.isArray(docChecks[activeGuide.id]) ? docChecks[activeGuide.id] : [];
  const doneCount = docs.filter((_, idx) => checkedArr.includes(idx)).length;

  return (
    <div className="animate-panel space-y-7">
      {/* Hand-Drawn Global Scholarship Header Banner */}
      <section className="overflow-hidden rounded-3xl border border-[#DFE6F2] bg-white shadow-[0_6px_24px_-10px_rgba(37,99,235,0.12)]">
        <div className="grid grid-cols-1 items-stretch md:grid-cols-12">
          <div className="flex flex-col justify-between p-6 sm:p-7 md:col-span-7">
            <div>
              <p className="text-[12px] font-bold text-[#F9603E]">
                {isMn
                  ? `${SCHOLARSHIP_GUIDES.length} тэтгэлэг · Цаглабар ба бичиг баримтын чек-лист`
                  : `${SCHOLARSHIP_GUIDES.length} Scholarships · Timelines & Document Checklists`}
              </p>
              <h1 className="mt-1.5 font-serif text-[26px] font-extrabold text-[#111B33] sm:text-[32px]">
                {isMn ? 'Тэтгэлэг авах алхам алхмаар заавар' : 'Step-by-Step Scholarship Guides'}
              </h1>
              <p className="mt-2 text-[14px] leading-relaxed text-[#5A6B86]">
                {isMn
                  ? 'Илгээлт-2100, Оюу Толгой, MEXT, GKS, Унгар зэрэг 100% тэтгэлгийн бүх шаардлага нэг дор.'
                  : 'Track deadlines and check off every required document for domestic & international 100% awards.'}
              </p>
            </div>

            <div className="mt-5">
              <div className="inline-flex flex-wrap rounded-xl border border-[#DCE4F2] bg-[#EEF3FB] p-1" role="group">
                {[
                  { id: 'all' as const, label: isMn ? `Бүгд (${SCHOLARSHIP_GUIDES.length})` : `All (${SCHOLARSHIP_GUIDES.length})` },
                  { id: 'domestic' as const, label: isMn ? `Дотоод (${domesticCount})` : `Domestic (${domesticCount})` },
                  { id: 'intl' as const, label: isMn ? `Гадаад (${intlCount})` : `International (${intlCount})` },
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => onSetGuideFilter(f.id)}
                    className={`rounded-lg px-3 py-1.5 text-[12.5px] font-bold transition-colors whitespace-nowrap ${
                      guideFilter === f.id
                        ? 'bg-white text-[#2563EB] shadow-xs'
                        : 'text-[#5A6B86] hover:text-[#111B33]'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex min-h-[190px] items-center justify-center overflow-hidden border-t border-[#E7EDF7] bg-[#FFF8F5] p-2 md:col-span-5 md:border-l md:border-t-0">
            <GlobalScholarshipDoodle className="h-full max-h-[215px] w-full" />
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <div className="divide-y divide-[#EEF2FA] overflow-hidden rounded-2xl border border-[#DFE6F2] bg-white shadow-[0_2px_12px_-4px_rgba(17,27,51,0.06)]">
            {visibleGuides.map((g) => {
              const selected = g.id === activeGuide.id;
              const gDocs = isMn ? g.docs_mn : g.docs_en;
              const gChecked = (docChecks[g.id] || []).filter((i) => i < gDocs.length).length;
              return (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => onSelectGuide(g.id)}
                  className={`flex w-full items-start justify-between gap-3 px-4 py-3.5 text-left transition-colors ${
                    selected ? 'bg-[#2563EB] text-white' : 'text-[#111B33] hover:bg-[#F5F8FD]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span
                        className={`font-mono text-[11px] font-bold ${
                          selected ? 'text-[#FFD43B]' : 'text-[#F9603E]'
                        }`}
                      >
                        {g.countryCode}
                      </span>
                      <span className="truncate text-[14px] font-bold">
                        {isMn ? g.tab_mn : g.tab_en}
                      </span>
                    </div>
                    <div
                      className={`mt-0.5 truncate text-[12px] ${
                        selected ? 'text-blue-100' : 'text-[#5A6B86]'
                      }`}
                    >
                      {isMn ? g.badge_mn : g.badge_en}
                    </div>
                  </div>
                  <span
                    className={`shrink-0 font-mono text-[11px] tabular-nums ${
                      selected ? 'text-blue-100' : 'text-[#8A99B2]'
                    }`}
                  >
                    {gChecked}/{gDocs.length}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-8">
          <article className="rounded-2xl border border-[#DFE6F2] bg-white p-6 shadow-[0_2px_12px_-4px_rgba(17,27,51,0.06)] sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E7EDF7] pb-5">
              <div>
                <div className="flex items-center gap-2 text-[12px] font-bold text-[#F9603E]">
                  <span className="font-mono">{activeGuide.countryCode}</span>
                  <span aria-hidden="true">·</span>
                  <span>{isMn ? activeGuide.badge_mn : activeGuide.badge_en}</span>
                </div>
                <h2 className="mt-1.5 font-serif text-[22px] font-extrabold leading-snug text-[#111B33]">
                  {isMn ? activeGuide.title_mn : activeGuide.title_en}
                </h2>
              </div>
              <a
                href={activeGuide.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2 text-[13px] font-bold text-white shadow-sm shadow-blue-600/20 transition-colors hover:bg-[#1D4ED8] whitespace-nowrap"
              >
                {isMn ? 'Албан ёсны портал' : 'Official Portal'}
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>

            <dl className="mt-6 grid grid-cols-1 gap-x-6 gap-y-4 border-b border-[#E7EDF7] pb-6 sm:grid-cols-2">
              <div>
                <dt className="text-[11.5px] font-semibold text-[#5A6B86]">
                  {isMn ? 'Хэн хамрагдах вэ?' : 'Who Can Apply'}
                </dt>
                <dd className="mt-1 text-[13.5px] font-bold text-[#111B33]">
                  {isMn ? activeGuide.summary.who_mn : activeGuide.summary.who_en}
                </dd>
              </div>
              <div>
                <dt className="text-[11.5px] font-semibold text-[#5A6B86]">
                  {isMn ? 'Тэтгэлгийн хамрах хүрээ' : 'What It Covers'}
                </dt>
                <dd className="mt-1 text-[13.5px] font-bold text-[#111B33]">
                  {isMn ? activeGuide.summary.covers_mn : activeGuide.summary.covers_en}
                </dd>
              </div>
              <div>
                <dt className="text-[11.5px] font-semibold text-[#5A6B86]">
                  {isMn ? 'Бүртгэлийн хугацаа' : 'Application Timeline'}
                </dt>
                <dd className="mt-1 text-[13.5px] font-bold text-[#111B33]">
                  {isMn ? activeGuide.summary.when_mn : activeGuide.summary.when_en}
                </dd>
              </div>
              <div>
                <dt className="text-[11.5px] font-semibold text-[#5A6B86]">
                  {isMn ? 'Хэлний шаардлага' : 'Language Requirement'}
                </dt>
                <dd className="mt-1 text-[13.5px] font-bold text-[#111B33]">
                  {isMn ? activeGuide.summary.lang_mn : activeGuide.summary.lang_en}
                </dd>
              </div>
            </dl>

            <div className="mt-6">
              <h3 className="text-[14px] font-bold text-[#111B33]">
                {isMn ? 'Өргөдөл гаргах 4 алхам' : '4-Step Application Process'}
              </h3>
              <ol className="mt-4 space-y-4">
                {steps.map((s, idx) => (
                  <li key={s.t} className="grid grid-cols-1 gap-1 sm:grid-cols-12 sm:gap-4">
                    <div className="flex items-baseline gap-2 sm:col-span-3">
                      <span className="font-mono text-[12px] font-bold text-[#2563EB]">
                        0{idx + 1}.
                      </span>
                      <span className="text-[12px] font-semibold text-[#5A6B86]">{s.time}</span>
                    </div>
                    <div className="sm:col-span-9">
                      <h4 className="text-[14px] font-bold text-[#111B33]">{s.t}</h4>
                      <p className="mt-0.5 text-[13px] leading-relaxed text-[#5A6B86]">{s.d}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <div className="mt-8 border-t border-[#E7EDF7] pt-6">
              <div className="flex items-center justify-between gap-4">
                <h3 className="text-[14px] font-bold text-[#111B33]">
                  {isMn ? 'Бүрдүүлэх бичиг баримтын чек-лист' : 'Required Documents Checklist'}
                </h3>
                <span className="font-mono text-[12.5px] font-bold text-[#0CA678] tabular-nums">
                  {doneCount} / {docs.length} {isMn ? 'бэлэн' : 'ready'}
                </span>
              </div>

              <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[#E6EDF8]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#2563EB] to-[#0CA678] transition-all duration-200"
                  style={{ width: `${Math.round((doneCount / Math.max(1, docs.length)) * 100)}%` }}
                />
              </div>

              <ul className="mt-4 space-y-2">
                {docs.map((doc, idx) => {
                  const checked = checkedArr.includes(idx);
                  return (
                    <li key={doc}>
                      <button
                        type="button"
                        onClick={() => onToggleDocCheck(activeGuide.id, idx)}
                        className={`flex w-full items-start gap-3 rounded-xl border px-3.5 py-2.5 text-left text-[13.5px] transition-colors ${
                          checked
                            ? 'border-[#A7F3D0] bg-[#ECFDF5] text-[#5A6B86]'
                            : 'border-[#DCE4F2] bg-white text-[#1E293B] hover:border-[#2563EB]/50 hover:bg-[#F7FAFF]'
                        }`}
                      >
                        <span
                          className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${
                            checked
                              ? 'border-[#0CA678] bg-[#0CA678] text-white'
                              : 'border-[#B8C6DD] bg-white'
                          }`}
                        >
                          {checked && <Check className="h-3 w-3 stroke-[3]" />}
                        </span>
                        <span className={checked ? 'line-through' : ''}>{doc}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            {activeGuide.tip_mn && (
              <div className="mt-6 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/80 p-4 text-[13px] text-amber-950">
                <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                <p className="leading-relaxed">
                  <strong className="font-bold">
                    {isMn ? 'Анхаарах зөвлөгөө: ' : 'Key Tip: '}
                  </strong>
                  {isMn ? activeGuide.tip_mn : activeGuide.tip_en}
                </p>
              </div>
            )}
          </article>
        </div>
      </div>
    </div>
  );
};
