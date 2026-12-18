import React, { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  CheckCircle2,
  Scale,
  SlidersHorizontal,
  X,
  XCircle,
} from 'lucide-react';
import { UNIVERSITIES } from '../data/eduguideData';
import { EyeshState, Lang, MainTab, University } from '../types';
import { getUniCardCategory } from '../utils/calculations';

import { CampusBuildingDoodle } from './Doodles';

interface UniversitiesViewProps {
  lang: Lang;
  eyesh: EyeshState;
  uniFilter: 'all' | 'eligible' | 'public' | 'private' | 'intl';
  onSetUniFilter: (f: 'all' | 'eligible' | 'public' | 'private' | 'intl') => void;
  uniSort: 'default' | 'asc' | 'desc' | 'name';
  onSetUniSort: (s: 'default' | 'asc' | 'desc' | 'name') => void;
  compareIds: string[];
  onToggleCompare: (id: string) => void;
  onClearCompare: () => void;
  highlightedUniId: string | null;
  onSelectTab: (tab: MainTab) => void;
}

export const UniversitiesView: React.FC<UniversitiesViewProps> = ({
  lang,
  eyesh,
  uniFilter,
  onSetUniFilter,
  uniSort,
  onSetUniSort,
  compareIds,
  onToggleCompare,
  onClearCompare,
  highlightedUniId,
  onSelectTab,
}) => {
  const isMn = lang === 'mn';
  const [detailUni, setDetailUni] = useState<University | null>(null);
  const [compareModalOpen, setCompareModalOpen] = useState(false);

  const counts = useMemo(
    () => ({
      all: UNIVERSITIES.length,
      eligible:
        eyesh.valid && eyesh.weighted !== null
          ? UNIVERSITIES.filter((u) => eyesh.weighted! >= u.threshold).length
          : 0,
      public: UNIVERSITIES.filter((u) => getUniCardCategory(u) === 'public').length,
      private: UNIVERSITIES.filter((u) => {
        const c = getUniCardCategory(u);
        return c === 'private' || c === 'joint';
      }).length,
      intl: UNIVERSITIES.filter((u) => u.category === 'intl').length,
    }),
    [eyesh]
  );

  const filteredList = useMemo(() => {
    let list = UNIVERSITIES.filter((u) => {
      const cat = getUniCardCategory(u);
      if (uniFilter === 'public') return cat === 'public';
      if (uniFilter === 'private') return cat === 'private' || cat === 'joint';
      if (uniFilter === 'intl') return cat === 'intl';
      if (uniFilter === 'eligible') {
        return eyesh.valid && eyesh.weighted !== null && eyesh.weighted >= u.threshold;
      }
      return true;
    });

    if (uniSort === 'asc') {
      list = [...list].sort((a, b) => a.threshold - b.threshold);
    } else if (uniSort === 'desc') {
      list = [...list].sort((a, b) => b.threshold - a.threshold);
    } else if (uniSort === 'name') {
      list = [...list].sort((a, b) =>
        (isMn ? a.name_mn : a.name_en).localeCompare(isMn ? b.name_mn : b.name_en)
      );
    }
    return list;
  }, [uniFilter, uniSort, eyesh, isMn]);

  const compareItems = useMemo(
    () => compareIds.map((id) => UNIVERSITIES.find((u) => u.id === id)).filter(Boolean) as University[],
    [compareIds]
  );

  const minThreshold = Math.min(...UNIVERSITIES.map((u) => u.threshold));

  return (
    <div className="animate-panel space-y-6 pb-16">
      {/* Hand-Drawn Campus Directory Header */}
      <section className="overflow-hidden rounded-3xl border border-[#DFE6F2] bg-white shadow-[0_6px_24px_-10px_rgba(37,99,235,0.12)]">
        <div className="grid grid-cols-1 items-stretch md:grid-cols-12">
          <div className="flex flex-col justify-between p-6 sm:p-7 md:col-span-7">
            <div>
              <p className="text-[12px] font-bold text-[#0CA678]">
                {isMn
                  ? `${UNIVERSITIES.length} их сургууль · Жишиг босго ба төлбөр`
                  : `${UNIVERSITIES.length} Institutions · Reference Cutoffs & Tuition`}
              </p>
              <h1 className="mt-1.5 font-serif text-[26px] font-extrabold text-[#111B33] sm:text-[32px]">
                {isMn ? 'Монгол ба гадаадын их сургуулиуд' : 'Universities Directory'}
              </h1>
              <p className="mt-2 text-[14px] leading-relaxed text-[#5A6B86]">
                {isMn
                  ? 'Босго оноо, төлбөрөөр шүүж 3 хүртэлх сургуулийг зэрэгцүүлэн харьцуулаарай.'
                  : 'Filter by cutoff or category and compare up to 3 universities side by side.'}
              </p>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-3 rounded-2xl border border-[#E3EAF5] bg-[#FAFBFD] px-4 py-3 text-[13px]">
              <div className="flex-1">
                <div className="text-[11px] font-semibold text-[#5A6B86]">
                  {isMn ? 'Таны жигнэсэн ЭЕШ' : 'Your Weighted EYESH'}
                </div>
                <div className="font-mono font-bold text-[#111B33] tabular-nums">
                  {eyesh.valid && eyesh.weighted !== null ? `${eyesh.weighted} / 800` : '—'}{' '}
                  <span className="font-sans text-[12px] font-semibold text-[#0CA678]">
                    ({isMn ? `Тэнцэх ${counts.eligible}` : `${counts.eligible} eligible`})
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onSelectTab('home')}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCE4F2] bg-white px-3.5 py-2 text-[12.5px] font-bold text-[#111B33] transition-colors hover:border-[#2563EB] hover:text-[#2563EB] whitespace-nowrap"
              >
                <SlidersHorizontal className="h-3.5 w-3.5 text-[#2563EB]" />
                {isMn ? 'Оноо өөрчлөх' : 'Adjust Score'}
              </button>
            </div>
          </div>

          <div className="flex min-h-[190px] items-center justify-center overflow-hidden border-t border-[#E7EDF7] bg-[#F5FBF8] p-2 md:col-span-5 md:border-l md:border-t-0">
            <CampusBuildingDoodle className="h-full max-h-[215px] w-full" />
          </div>
        </div>
      </section>

      {/* Filter Segmented Bar + Sort Control */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap rounded-xl border border-[#DCE4F2] bg-[#EEF3FB] p-1">
          {[
            { id: 'all' as const, label: isMn ? `Бүгд (${counts.all})` : `All (${counts.all})` },
            { id: 'eligible' as const, label: isMn ? `Тэнцэх (${counts.eligible})` : `Eligible (${counts.eligible})` },
            { id: 'public' as const, label: isMn ? `Улсын (${counts.public})` : `Public (${counts.public})` },
            { id: 'private' as const, label: isMn ? `Хувийн / Хамтарсан (${counts.private})` : `Private / Joint (${counts.private})` },
            { id: 'intl' as const, label: isMn ? `Гадаад (${counts.intl})` : `Int'l (${counts.intl})` },
          ].map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => onSetUniFilter(f.id)}
              className={`rounded-lg px-3 py-1.5 text-[12.5px] font-bold transition-colors whitespace-nowrap ${
                uniFilter === f.id
                  ? 'bg-white text-[#2563EB] shadow-xs'
                  : 'text-[#5A6B86] hover:text-[#111B33]'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 text-[12.5px]">
          <label htmlFor="uni-sort" className="font-semibold text-[#5A6B86]">
            {isMn ? 'Эрэмбэ:' : 'Sort:'}
          </label>
          <select
            id="uni-sort"
            value={uniSort}
            onChange={(e) => onSetUniSort(e.target.value as 'default' | 'asc' | 'desc' | 'name')}
            className="rounded-xl border border-[#DCE4F2] bg-white px-3 py-1.5 text-[12.5px] font-bold text-[#111B33] focus:border-[#2563EB] focus:outline-none"
          >
            <option value="default">{isMn ? 'Санал болгох' : 'Recommended'}</option>
            <option value="asc">{isMn ? 'Босго: Бага → Их' : 'Cutoff: Low → High'}</option>
            <option value="desc">{isMn ? 'Босго: Их → Бага' : 'Cutoff: High → Low'}</option>
            <option value="name">{isMn ? 'Нэрээр (А–Я)' : 'Name (A–Z)'}</option>
          </select>
        </div>
      </div>

      {/* University Grid */}
      {filteredList.length === 0 ? (
        <div className="rounded-2xl border border-[#DFE6F2] bg-white p-10 text-center">
          <p className="text-[14px] text-[#5A6B86]">
            {isMn
              ? `Одоогийн ЭЕШ оноонд тэнцэх их сургууль олдсонгүй (хамгийн бага босго ${minThreshold}+).`
              : `No universities match your current EYESH score (minimum reference cutoff is ${minThreshold}+).`}
          </p>
          <button
            type="button"
            onClick={() => onSetUniFilter('all')}
            className="mt-4 rounded-xl bg-[#2563EB] px-4 py-2 text-[13px] font-bold text-white transition-colors hover:bg-[#1D4ED8]"
          >
            {isMn ? 'Бүх сургуулийг харах' : 'Show All Universities'}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredList.map((u) => {
            const isCompared = compareIds.includes(u.id);
            const isHighlighted = highlightedUniId === u.id;
            const diff =
              eyesh.valid && eyesh.weighted !== null ? eyesh.weighted - u.threshold : null;
            const isEligible = diff !== null && diff >= 0;

            return (
              <article
                key={u.id}
                id={`uni-${u.id}`}
                className={`flex flex-col justify-between rounded-2xl border bg-white p-5 shadow-[0_2px_12px_-4px_rgba(17,27,51,0.06)] transition-all hover:-translate-y-0.5 ${
                  isHighlighted
                    ? 'border-[#2563EB] ring-2 ring-[#2563EB]/25'
                    : 'border-[#DFE6F2] hover:border-[#2563EB]/50'
                }`}
              >
                <div>
                  {/* Quiet Unboxed Metadata Line */}
                  <div className="flex items-center justify-between gap-2 text-[12px] text-[#5A6B86]">
                    <div className="flex items-center gap-1.5 truncate">
                      <span className="font-mono font-bold text-[#2563EB]">
                        {isMn ? u.short_mn : u.short_en}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">{isMn ? u.type_mn : u.type_en}</span>
                    </div>
                    {diff !== null && (
                      <span
                        className={`inline-flex shrink-0 items-center gap-1 font-mono text-[11.5px] font-bold tabular-nums ${
                          isEligible ? 'text-[#0CA678]' : 'text-[#E11D48]'
                        }`}
                      >
                        {isEligible ? (
                          <CheckCircle2 className="h-3.5 w-3.5" />
                        ) : (
                          <XCircle className="h-3.5 w-3.5" />
                        )}
                        {isEligible ? `+${diff}` : `${diff}`}
                      </span>
                    )}
                  </div>

                  {/* Primary Title */}
                  <h2 className="mt-2 text-[15.5px] font-bold leading-snug text-[#111B33]">
                    {isMn ? u.name_mn : u.name_en}
                  </h2>
                  <p className="mt-1 text-[12.5px] text-[#5A6B86]">
                    {isMn ? u.loc_mn : u.loc_en}
                  </p>

                  {/* Structured Metrics Row */}
                  <div className="mt-4 grid grid-cols-2 gap-3 border-y border-[#EEF2FA] py-3 text-[12.5px]">
                    <div>
                      <div className="text-[11px] font-medium text-[#8A99B2]">
                        {isMn ? 'Жишиг ЭЕШ босго' : 'Ref. Cutoff'}
                      </div>
                      <div className="mt-0.5 font-mono font-bold text-[#111B33] tabular-nums">
                        {u.threshold}+
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] font-medium text-[#8A99B2]">
                        {isMn ? 'Төлбөр' : 'Tuition'}
                      </div>
                      <div
                        className="mt-0.5 truncate font-semibold text-[#1E293B]"
                        title={isMn ? u.tuition_mn : u.tuition_en}
                      >
                        {isMn ? u.tuition_mn : u.tuition_en}
                      </div>
                    </div>
                  </div>

                  {/* Programs Summary */}
                  <p className="mt-3 line-clamp-2 text-[13px] leading-relaxed text-[#5A6B86]">
                    {isMn ? u.prog_mn : u.prog_en}
                  </p>
                </div>

                {/* Clean Action Footer */}
                <div className="mt-5 flex items-center justify-between gap-2 border-t border-[#EEF2FA] pt-3">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setDetailUni(u)}
                      className="rounded-lg border border-[#DCE4F2] px-3 py-1.5 text-[12px] font-bold text-[#334155] transition-colors hover:border-[#2563EB] hover:text-[#2563EB]"
                    >
                      {isMn ? 'Дэлгэрэнгүй' : 'Details'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleCompare(u.id)}
                      className={`inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-[12px] font-bold transition-colors ${
                        isCompared
                          ? 'border-[#2563EB] bg-[#2563EB] text-white'
                          : 'border-[#DCE4F2] text-[#334155] hover:border-[#2563EB] hover:text-[#2563EB]'
                      }`}
                    >
                      {isCompared && <Check className="h-3 w-3" />}
                      {isCompared
                        ? isMn
                          ? 'Сонгосон'
                          : 'Added'
                        : isMn
                        ? 'Харьцуулах'
                        : 'Compare'}
                    </button>
                  </div>

                  <a
                    href={u.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-0.5 text-[12.5px] font-bold text-[#2563EB] transition-colors hover:text-[#1D4ED8] whitespace-nowrap"
                  >
                    {isMn ? 'Портал' : 'Portal'}
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Floating Comparison Bar (centered over main workspace beside 256px sidebar) */}
      {compareItems.length > 0 && (
        <div className="fixed bottom-5 left-1/2 z-30 flex w-[min(92vw,720px)] -translate-x-1/2 flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#2B3D66] bg-[#111B33] px-4 py-3 text-white shadow-2xl lg:left-[calc(50%+128px)]">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[12px] font-semibold text-slate-300">
              {isMn ? 'Харьцуулах' : 'Compare'} ({compareItems.length}/3):
            </span>
            {compareItems.map((u) => (
              <span
                key={u.id}
                className="inline-flex items-center gap-1.5 rounded-lg bg-white/12 px-2.5 py-1 text-[12px] font-bold"
              >
                {isMn ? u.short_mn : u.short_en}
                <button
                  type="button"
                  onClick={() => onToggleCompare(u.id)}
                  className="text-slate-300 hover:text-white"
                  aria-label={`Remove ${isMn ? u.short_mn : u.short_en}`}
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setCompareModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#FFD43B] px-3.5 py-1.5 text-[12.5px] font-extrabold text-[#111B33] transition-colors hover:bg-[#FFE066]"
            >
              <Scale className="h-3.5 w-3.5" />
              {isMn ? 'Харьцуулж үзэх' : 'Compare Now'}
            </button>
            <button
              type="button"
              onClick={onClearCompare}
              className="rounded-xl border border-white/20 px-3 py-1.5 text-[12px] font-semibold text-slate-200 transition-colors hover:bg-white/10"
            >
              {isMn ? 'Цэвэрлэх' : 'Clear'}
            </button>
          </div>
        </div>
      )}

      {/* University Detail Modal */}
      {detailUni && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/50 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDetailUni(null);
          }}
        >
          <div className="max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[#DFE6F2] bg-white p-6 shadow-2xl sm:p-7">
            <div className="flex items-start justify-between gap-4 border-b border-[#E7EDF7] pb-4">
              <div>
                <div className="flex items-center gap-2 text-[12px] text-[#5A6B86]">
                  <span className="font-mono font-bold text-[#2563EB]">
                    {isMn ? detailUni.short_mn : detailUni.short_en}
                  </span>
                  <span>·</span>
                  <span>{isMn ? detailUni.type_mn : detailUni.type_en}</span>
                  <span>·</span>
                  <span>{isMn ? detailUni.loc_mn : detailUni.loc_en}</span>
                </div>
                <h2 className="mt-1.5 font-serif text-[21px] font-extrabold text-[#111B33]">
                  {isMn ? detailUni.name_mn : detailUni.name_en}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setDetailUni(null)}
                className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#F2F6FC] hover:text-[#111B33]"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <dl className="mt-5 grid grid-cols-1 gap-4 border-b border-[#E7EDF7] pb-5 sm:grid-cols-3">
              <div>
                <dt className="text-[11.5px] font-semibold text-[#5A6B86]">
                  {isMn ? 'Жишиг ЭЕШ босго' : 'Reference Min EYESH'}
                </dt>
                <dd className="mt-1 font-mono text-[18px] font-bold text-[#111B33] tabular-nums">
                  {detailUni.threshold}+
                </dd>
              </div>
              <div>
                <dt className="text-[11.5px] font-semibold text-[#5A6B86]">
                  {isMn ? 'Таны онооны төлөв' : 'Your Match Status'}
                </dt>
                <dd className="mt-1 text-[14px] font-bold">
                  {eyesh.valid && eyesh.weighted !== null ? (
                    eyesh.weighted >= detailUni.threshold ? (
                      <span className="text-[#0CA678]">
                        {isMn
                          ? `Тэнцэнэ (+${eyesh.weighted - detailUni.threshold})`
                          : `Eligible (+${eyesh.weighted - detailUni.threshold})`}
                      </span>
                    ) : (
                      <span className="text-[#E11D48]">
                        {isMn
                          ? `${detailUni.threshold - eyesh.weighted} оноо дутуу`
                          : `${detailUni.threshold - eyesh.weighted} pts short`}
                      </span>
                    )
                  ) : (
                    <span className="text-[#8A99B2]">—</span>
                  )}
                </dd>
              </div>
              <div>
                <dt className="text-[11.5px] font-semibold text-[#5A6B86]">
                  {isMn ? 'Төлбөр / Тэтгэлэг' : 'Tuition / Funding'}
                </dt>
                <dd className="mt-1 text-[13.5px] font-bold text-[#111B33]">
                  {isMn ? detailUni.tuition_mn : detailUni.tuition_en}
                </dd>
              </div>
            </dl>

            <div className="mt-5">
              <h3 className="text-[13px] font-bold text-[#111B33]">
                {isMn ? 'Гол чиглэл ба хөтөлбөрүүд' : 'Key Academic Programs'}
              </h3>
              <ul className="mt-2.5 flex flex-wrap gap-2">
                {(isMn ? detailUni.prog_mn : detailUni.prog_en)
                  .split(',')
                  .map((p) => p.trim())
                  .filter(Boolean)
                  .map((prog) => (
                    <li
                      key={prog}
                      className="rounded-lg border border-[#DCE4F2] bg-[#F7FAFF] px-3 py-1 text-[13px] font-medium text-[#1E293B]"
                    >
                      {prog}
                    </li>
                  ))}
              </ul>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#E7EDF7] pt-5">
              <button
                type="button"
                onClick={() => onToggleCompare(detailUni.id)}
                className="rounded-xl border border-[#DCE4F2] px-4 py-2 text-[13px] font-bold text-[#334155] transition-colors hover:border-[#2563EB] hover:text-[#2563EB]"
              >
                {compareIds.includes(detailUni.id)
                  ? isMn
                    ? 'Харьцуулалтаас хасах'
                    : 'Remove from Compare'
                  : isMn
                  ? 'Харьцуулалтад нэмэх'
                  : 'Add to Compare'}
              </button>
              <a
                href={detailUni.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#2563EB] px-4 py-2 text-[13px] font-bold text-white transition-colors hover:bg-[#1D4ED8]"
              >
                {isMn ? 'Албан ёсны элсэлтийн портал' : 'Official Admission Portal'}
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Side-by-Side Comparison Modal */}
      {compareModalOpen && compareItems.length > 0 && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/50 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setCompareModalOpen(false);
          }}
        >
          <div className="max-h-[88vh] w-full max-w-4xl overflow-y-auto rounded-3xl border border-[#DFE6F2] bg-white p-6 shadow-2xl sm:p-7">
            <div className="flex items-start justify-between gap-4 border-b border-[#E7EDF7] pb-4">
              <div>
                <h2 className="font-serif text-[21px] font-extrabold text-[#111B33]">
                  {isMn ? 'Их сургуулиудын харьцуулалт' : 'Side-by-Side Comparison'}
                </h2>
                <p className="mt-1 text-[13px] text-[#5A6B86]">
                  {isMn
                    ? `Сонгосон ${compareItems.length} их сургуулийн үндсэн үзүүлэлт`
                    : `Comparing ${compareItems.length} selected universities`}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCompareModalOpen(false)}
                className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#F2F6FC] hover:text-[#111B33]"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 overflow-x-auto">
              <table className="w-full min-w-[540px] border-collapse text-left text-[13px]">
                <thead>
                  <tr className="border-b border-[#E7EDF7]">
                    <th className="w-36 py-3 pr-4 font-bold text-[#5A6B86]">
                      {isMn ? 'Үзүүлэлт' : 'Metric'}
                    </th>
                    {compareItems.map((u) => (
                      <th key={u.id} className="px-3 py-3 font-bold text-[#111B33]">
                        {isMn ? u.name_mn : u.name_en}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF2FA]">
                  <tr>
                    <td className="py-3 pr-4 font-semibold text-[#5A6B86]">{isMn ? 'Төрөл' : 'Type'}</td>
                    {compareItems.map((u) => (
                      <td key={u.id} className="px-3 py-3 text-[#1E293B]">
                        {isMn ? u.type_mn : u.type_en}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-semibold text-[#5A6B86]">{isMn ? 'Байршил' : 'Location'}</td>
                    {compareItems.map((u) => (
                      <td key={u.id} className="px-3 py-3 text-[#1E293B]">
                        {isMn ? u.loc_mn : u.loc_en}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-semibold text-[#5A6B86]">{isMn ? 'ЭЕШ босго' : 'Min EYESH'}</td>
                    {compareItems.map((u) => (
                      <td key={u.id} className="px-3 py-3 font-mono font-bold text-[#111B33] tabular-nums">
                        {u.threshold}+
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-semibold text-[#5A6B86]">
                      {isMn ? 'Таны онооны зөрүү' : 'Score Match'}
                    </td>
                    {compareItems.map((u) => {
                      const diff =
                        eyesh.valid && eyesh.weighted !== null ? eyesh.weighted - u.threshold : null;
                      return (
                        <td key={u.id} className="px-3 py-3 font-mono font-bold tabular-nums">
                          {diff === null ? (
                            '—'
                          ) : diff >= 0 ? (
                            <span className="text-[#0CA678]">+{diff}</span>
                          ) : (
                            <span className="text-[#E11D48]">{diff}</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-semibold text-[#5A6B86]">{isMn ? 'Төлбөр' : 'Tuition'}</td>
                    {compareItems.map((u) => (
                      <td key={u.id} className="px-3 py-3 text-[#1E293B]">
                        {isMn ? u.tuition_mn : u.tuition_en}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-semibold text-[#5A6B86]">{isMn ? 'Хөтөлбөр' : 'Programs'}</td>
                    {compareItems.map((u) => (
                      <td key={u.id} className="px-3 py-3 text-[#5A6B86]">
                        {isMn ? u.prog_mn : u.prog_en}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-semibold text-[#5A6B86]">{isMn ? 'Портал' : 'Portal'}</td>
                    {compareItems.map((u) => (
                      <td key={u.id} className="px-3 py-3">
                        <a
                          href={u.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-bold text-[#2563EB] hover:text-[#1D4ED8]"
                        >
                          {isMn ? 'Нээх' : 'Open'}
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </a>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
