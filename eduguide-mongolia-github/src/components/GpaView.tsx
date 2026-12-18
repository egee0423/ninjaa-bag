import React from 'react';
import { CheckCircle2, Circle, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { GPA_SCALES } from '../data/eduguideData';
import { GpaCourse, GpaSummary, Lang } from '../types';
import {
  evalCourseRow,
  getScaleEntryByGpaValue,
  getScaleEntryByPct,
} from '../utils/calculations';

import { StudyDeskDoodle } from './Doodles';

interface GpaViewProps {
  lang: Lang;
  gpaMode: 'courses' | 'convert';
  onSetGpaMode: (mode: 'courses' | 'convert') => void;
  gpaScale: 'mn_uni' | 'intl';
  onSetGpaScale: (scale: 'mn_uni' | 'intl') => void;
  gpaInputType: 'letter' | 'percent';
  onSetGpaInputType: (t: 'letter' | 'percent') => void;
  courses: GpaCourse[];
  onUpdateCourse: (idx: number, field: keyof GpaCourse, val: string) => void;
  onAddCourse: () => void;
  onRemoveCourse: (idx: number) => void;
  onLoadSample: () => void;
  onClearCourses: () => void;
  prevGpa: string;
  prevCredits: string;
  onUpdatePrevGpa: (val: string) => void;
  onUpdatePrevCredits: (val: string) => void;
  quickPct: string;
  onUpdateQuickPct: (val: string) => void;
  onUpdateQuickGpa: (val: string) => void;
  gpaSummary: GpaSummary;
  onJumpToGuide: (guideId: string) => void;
}

export const GpaView: React.FC<GpaViewProps> = ({
  lang,
  gpaMode,
  onSetGpaMode,
  gpaScale,
  onSetGpaScale,
  gpaInputType,
  onSetGpaInputType,
  courses,
  onUpdateCourse,
  onAddCourse,
  onRemoveCourse,
  onLoadSample,
  onClearCourses,
  prevGpa,
  prevCredits,
  onUpdatePrevGpa,
  onUpdatePrevCredits,
  quickPct,
  onUpdateQuickPct,
  onUpdateQuickGpa,
  gpaSummary,
  onJumpToGuide,
}) => {
  const isMn = lang === 'mn';
  const scale = GPA_SCALES[gpaScale] || GPA_SCALES.mn_uni;

  const getStanding = (val: number | null) => {
    if (val === null) return { label: isMn ? 'Мэдээлэл дутуу' : 'Incomplete', color: 'text-[#5A6B86]' };
    if (val >= 3.7) return { label: isMn ? 'Онцгой сайн (High Honors)' : 'High Honors (Summa)', color: 'text-[#0CA678]' };
    if (val >= 3.2) return { label: isMn ? 'Тэтгэлэгт өрсөлдөхүйц' : 'Scholarship Competitive', color: 'text-[#0CA678]' };
    if (val >= 2.8) return { label: isMn ? 'Сайн (Good Standing)' : 'Good Standing', color: 'text-[#2563EB]' };
    if (val >= 2.0) return { label: isMn ? 'Хангалттай' : 'Satisfactory', color: 'text-amber-600' };
    return { label: isMn ? 'Сайжруулах шаардлагатай' : 'Needs Improvement', color: 'text-[#E11D48]' };
  };

  const renderBenchmarks = (gpaVal: number | null, pctVal: number | null) => {
    const items = [
      {
        guide: 'bzs',
        name: isMn ? 'БЗС / Илгээлт (2.8+)' : 'ELF / Loan Fund (2.8+)',
        pass: gpaVal !== null && gpaVal >= 2.8,
      },
      {
        guide: 'oyutolgoi',
        name: isMn ? 'Оюу Толгой (3.2+)' : 'Oyu Tolgoi (3.2+)',
        pass: gpaVal !== null && gpaVal >= 3.2,
      },
      {
        guide: 'gks',
        name: isMn ? 'GKS Солонгос (80%+)' : 'GKS Korea (80%+)',
        pass: pctVal !== null ? pctVal >= 80 : gpaVal !== null && gpaVal >= 2.7,
      },
      {
        guide: 'mext',
        name: isMn ? 'MEXT Япон (85%+)' : 'MEXT Japan (85%+)',
        pass: pctVal !== null ? pctVal >= 85 : gpaVal !== null && gpaVal >= 3.1,
      },
      {
        guide: 'hungary',
        name: isMn ? 'Унгар (70%+)' : 'Hungary (70%+)',
        pass: pctVal !== null ? pctVal >= 70 : gpaVal !== null && gpaVal >= 2.0,
      },
    ];

    return (
      <div className="mt-5 border-t border-[#EEF2FA] pt-4">
        <div className="text-[12px] font-semibold text-[#5A6B86]">
          {isMn ? 'Тэтгэлгийн голч дүнгийн жишиг шаардлага (дарж заавар үзэх)' : 'Scholarship GPA Benchmarks (click to view guide)'}
        </div>
        <div className="mt-2.5 flex flex-wrap gap-2">
          {items.map((it) => (
            <button
              key={it.guide}
              type="button"
              onClick={() => onJumpToGuide(it.guide)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-[12px] font-bold transition-colors ${
                it.pass
                  ? 'border-[#A7F3D0] bg-[#ECFDF5] text-[#059669] hover:border-[#0CA678]'
                  : 'border-[#DCE4F2] bg-[#F5F8FD] text-[#5A6B86] hover:border-[#2563EB] hover:text-[#111B33]'
              }`}
            >
              {it.pass ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Circle className="h-3.5 w-3.5" />}
              <span>{it.name}</span>
            </button>
          ))}
        </div>
      </div>
    );
  };

  const quickPctNum = parseFloat(quickPct);
  const quickEntry = getScaleEntryByPct(quickPctNum, scale);
  const quickLinear =
    Number.isFinite(quickPctNum) && quickPctNum >= 0 && quickPctNum <= 100
      ? Math.max(0, Math.min(4, ((quickPctNum - 55) / 45) * 4))
      : null;

  const standingCourses = getStanding(gpaSummary.effectiveGpa);
  const standingQuick = getStanding(quickEntry ? quickEntry.points : null);

  return (
    <div className="animate-panel space-y-7">
      {/* Header + Mode Segmented Switch */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#DFE6F2] pb-5">
        <div>
          <p className="text-[12px] font-bold text-[#F9603E]">
            {isMn ? '4.0 Шкала ба 0–100% Хөрвүүлэгч' : '4.0 Scale & 0–100% Grade Converter'}
          </p>
          <h1 className="mt-1 font-serif text-[28px] font-extrabold text-[#111B33] sm:text-[32px]">
            {isMn ? 'Голч дүн (GPA) тооцоолуур' : 'GPA & Grade Calculator'}
          </h1>
        </div>

        <div className="inline-flex rounded-xl border border-[#DCE4F2] bg-[#EEF3FB] p-1" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={gpaMode === 'courses'}
            onClick={() => onSetGpaMode('courses')}
            className={`rounded-lg px-3.5 py-1.5 text-[12.5px] font-bold transition-colors whitespace-nowrap ${
              gpaMode === 'courses' ? 'bg-white text-[#2563EB] shadow-xs' : 'text-[#5A6B86] hover:text-[#111B33]'
            }`}
          >
            {isMn ? 'Хичээл бүрээр бодох' : 'Course-by-Course'}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={gpaMode === 'convert'}
            onClick={() => onSetGpaMode('convert')}
            className={`rounded-lg px-3.5 py-1.5 text-[12.5px] font-bold transition-colors whitespace-nowrap ${
              gpaMode === 'convert' ? 'bg-white text-[#2563EB] shadow-xs' : 'text-[#5A6B86] hover:text-[#111B33]'
            }`}
          >
            {isMn ? 'Хувь ↔ 4.0 хөрвүүлэгч' : 'Percent ↔ 4.0 Converter'}
          </button>
        </div>
      </div>

      {/* Main Workspace (8 cols) + Visual Scale Sidebar (4 cols) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8">
          {gpaMode === 'courses' ? (
            <div className="rounded-2xl border border-[#DFE6F2] bg-white p-6 shadow-[0_2px_12px_-4px_rgba(17,27,51,0.06)] sm:p-7">
              {/* Controls Toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EEF2FA] pb-4">
                <div className="flex items-center gap-2 text-[12.5px]">
                  <label htmlFor="gpa-scale" className="font-bold text-[#5A6B86]">
                    {isMn ? 'Шкала:' : 'Scale:'}
                  </label>
                  <select
                    id="gpa-scale"
                    value={gpaScale}
                    onChange={(e) => onSetGpaScale(e.target.value as 'mn_uni' | 'intl')}
                    className="rounded-xl border border-[#DCE4F2] bg-[#F5F8FD] px-3 py-1.5 text-[12.5px] font-bold text-[#111B33] focus:border-[#2563EB] focus:bg-white focus:outline-none"
                  >
                    <option value="mn_uni">
                      {isMn ? GPA_SCALES.mn_uni.name_mn : GPA_SCALES.mn_uni.name_en}
                    </option>
                    <option value="intl">
                      {isMn ? GPA_SCALES.intl.name_mn : GPA_SCALES.intl.name_en}
                    </option>
                  </select>
                </div>

                <div className="inline-flex rounded-xl border border-[#DCE4F2] bg-[#EEF3FB] p-0.5">
                  <button
                    type="button"
                    onClick={() => onSetGpaInputType('letter')}
                    className={`rounded-lg px-2.5 py-1 text-[12px] font-bold transition-colors ${
                      gpaInputType === 'letter' ? 'bg-white text-[#2563EB] shadow-xs' : 'text-[#5A6B86]'
                    }`}
                  >
                    {isMn ? 'Үсэг (A–F)' : 'Letter (A–F)'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onSetGpaInputType('percent')}
                    className={`rounded-lg px-2.5 py-1 text-[12px] font-bold transition-colors ${
                      gpaInputType === 'percent' ? 'bg-white text-[#2563EB] shadow-xs' : 'text-[#5A6B86]'
                    }`}
                  >
                    {isMn ? 'Хувь (0–100%)' : 'Percent (%)'}
                  </button>
                </div>
              </div>

              {/* Course Grid Header */}
              <div className="mt-4 hidden grid-cols-12 gap-2.5 px-1 text-[11px] font-bold tracking-wider text-[#8A99B2] sm:grid">
                <span className="col-span-5">{isMn ? 'Хичээлийн нэр' : 'Course Name'}</span>
                <span className="col-span-2">{isMn ? 'Кредит' : 'Credits'}</span>
                <span className="col-span-3">
                  {gpaInputType === 'letter' ? (isMn ? 'Дүн' : 'Grade') : isMn ? 'Оноо (%)' : 'Score (%)'}
                </span>
                <span className="col-span-1 text-right">{isMn ? 'Оноо' : 'Pts'}</span>
                <span className="col-span-1" />
              </div>

              {/* Course Rows */}
              <div className="mt-2 space-y-2.5">
                {courses.map((c, idx) => {
                  const res = evalCourseRow(c, scale, gpaInputType);
                  return (
                    <div
                      key={c.id}
                      className="grid grid-cols-12 items-center gap-2 rounded-xl border border-[#EEF2FA] bg-[#FAFBFD] p-2 sm:border-none sm:bg-transparent sm:p-0"
                    >
                      <input
                        type="text"
                        value={c.name}
                        onChange={(e) => onUpdateCourse(idx, 'name', e.target.value)}
                        placeholder={isMn ? `Хичээл ${idx + 1}` : `Course ${idx + 1}`}
                        aria-label={isMn ? `Хичээл ${idx + 1}-ийн нэр` : `Course ${idx + 1} name`}
                        className="col-span-12 rounded-xl border border-[#DCE4F2] bg-white px-3 py-2 text-[13.5px] font-medium text-[#111B33] focus:border-[#2563EB] focus:outline-none sm:col-span-5"
                      />
                      <input
                        type="number"
                        min={0.5}
                        max={30}
                        step={0.5}
                        value={c.credits}
                        onChange={(e) => onUpdateCourse(idx, 'credits', e.target.value)}
                        aria-label={isMn ? 'Кредит' : 'Credits'}
                        className="col-span-4 rounded-xl border border-[#DCE4F2] bg-white px-2.5 py-2 text-right font-mono text-[13.5px] font-bold text-[#111B33] tabular-nums focus:border-[#2563EB] focus:outline-none sm:col-span-2"
                      />
                      {gpaInputType === 'letter' ? (
                        <select
                          value={c.letter}
                          onChange={(e) => onUpdateCourse(idx, 'letter', e.target.value)}
                          aria-label={isMn ? 'Үсгэн дүн' : 'Letter grade'}
                          className="col-span-5 rounded-xl border border-[#DCE4F2] bg-white px-2.5 py-2 text-[13px] font-bold text-[#111B33] focus:border-[#2563EB] focus:outline-none sm:col-span-3"
                        >
                          {scale.rows.map((r) => (
                            <option key={r.letter} value={r.letter}>
                              {r.letter} ({r.minPct}–{r.maxPct}%)
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          type="number"
                          min={0}
                          max={100}
                          step={0.5}
                          value={c.percent}
                          onChange={(e) => onUpdateCourse(idx, 'percent', e.target.value)}
                          aria-label={isMn ? 'Хувь' : 'Percentage'}
                          className="col-span-5 rounded-xl border border-[#DCE4F2] bg-white px-2.5 py-2 text-right font-mono text-[13.5px] font-bold text-[#111B33] tabular-nums focus:border-[#2563EB] focus:outline-none sm:col-span-3"
                        />
                      )}

                      <span className="col-span-2 text-right font-mono text-[13px] font-bold text-[#2563EB] tabular-nums sm:col-span-1">
                        {res.points !== null ? res.points.toFixed(1) : '—'}
                      </span>

                      <div className="col-span-1 flex justify-end">
                        <button
                          type="button"
                          onClick={() => onRemoveCourse(idx)}
                          disabled={courses.length <= 1}
                          className="rounded-lg p-2 text-[#8A99B2] transition-colors hover:bg-red-50 hover:text-red-600 disabled:opacity-30"
                          aria-label={isMn ? 'Хичээл устгах' : 'Remove course'}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Row Actions */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={onAddCourse}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#2563EB] px-4 py-2 text-[13px] font-bold text-white shadow-sm shadow-blue-600/20 transition-colors hover:bg-[#1D4ED8]"
                >
                  <Plus className="h-4 w-4" />
                  {isMn ? 'Хичээл нэмэх' : 'Add Course'}
                </button>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onLoadSample}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCE4F2] px-3 py-1.5 text-[12.5px] font-bold text-[#5A6B86] transition-colors hover:border-[#2563EB] hover:text-[#111B33]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    {isMn ? 'Жишээ ачаалах' : 'Load Sample'}
                  </button>
                  <button
                    type="button"
                    onClick={onClearCourses}
                    className="rounded-xl border border-[#DCE4F2] px-3 py-1.5 text-[12.5px] font-bold text-[#5A6B86] transition-colors hover:border-red-300 hover:text-red-600"
                  >
                    {isMn ? 'Цэвэрлэх' : 'Clear'}
                  </button>
                </div>
              </div>

              {/* Previous Cumulative Inputs */}
              <div className="mt-6 border-t border-[#EEF2FA] pt-5">
                <div className="text-[12.5px] font-bold text-[#1E293B]">
                  {isMn ? 'Өмнөх улирлуудын голч нэмж бодох (сонголттой)' : 'Include Previous Cumulative GPA (Optional)'}
                </div>
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label htmlFor="prev-gpa" className="block text-[11.5px] font-semibold text-[#5A6B86]">
                      {isMn ? 'Өмнөх голч (0.00–4.00)' : 'Previous GPA (0.00–4.00)'}
                    </label>
                    <input
                      id="prev-gpa"
                      type="number"
                      min={0}
                      max={4}
                      step={0.01}
                      placeholder="3.40"
                      value={prevGpa}
                      onChange={(e) => onUpdatePrevGpa(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-[#DCE4F2] bg-[#F5F8FD] px-3 py-2 font-mono text-[14px] font-bold text-[#111B33] tabular-nums focus:border-[#2563EB] focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="prev-credits" className="block text-[11.5px] font-semibold text-[#5A6B86]">
                      {isMn ? 'Өмнөх нийт кредит' : 'Previous Total Credits'}
                    </label>
                    <input
                      id="prev-credits"
                      type="number"
                      min={0}
                      max={300}
                      step={0.5}
                      placeholder="60"
                      value={prevCredits}
                      onChange={(e) => onUpdatePrevCredits(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-[#DCE4F2] bg-[#F5F8FD] px-3 py-2 font-mono text-[14px] font-bold text-[#111B33] tabular-nums focus:border-[#2563EB] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Live GPA Summary Readout */}
              <div className="mt-6 border-t border-[#E7EDF7] pt-6">
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <div className="text-[12px] font-semibold text-[#5A6B86]">
                      {gpaSummary.hasPrev
                        ? isMn
                          ? 'Нийт хуримтлагдсан голч (Cumulative GPA)'
                          : 'Cumulative GPA'
                        : isMn
                        ? 'Улирлын жигнэсэн голч (Semester GPA)'
                        : 'Semester Weighted GPA'}
                    </div>
                    <div className="mt-1 flex items-baseline gap-2">
                      <span className="font-serif text-[42px] font-extrabold leading-none text-[#2563EB] tabular-nums">
                        {gpaSummary.effectiveGpa !== null ? gpaSummary.effectiveGpa.toFixed(2) : '—'}
                      </span>
                      <span className="font-mono text-[15px] text-[#8A99B2]">/ 4.00</span>
                    </div>
                  </div>

                  <div className="text-left sm:text-right">
                    <div className={`text-[13.5px] font-bold ${standingCourses.color}`}>
                      {standingCourses.label}
                    </div>
                    <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 font-mono text-[12px] text-[#5A6B86] tabular-nums sm:justify-end">
                      {gpaSummary.hasPrev && gpaSummary.semesterGpa !== null && (
                        <span>
                          {isMn ? 'Улирал:' : 'Term:'} {gpaSummary.semesterGpa.toFixed(2)}
                        </span>
                      )}
                      <span>
                        {isMn ? 'Кредит:' : 'Credits:'} {gpaSummary.cumulativeCredits}
                      </span>
                      {gpaSummary.avgPctApprox !== null && (
                        <span>~{gpaSummary.avgPctApprox.toFixed(1)}%</span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="mt-4 h-3 w-full overflow-hidden rounded-full bg-[#E6EDF8]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#2563EB] to-[#0CA678] transition-all duration-200"
                    style={{
                      width: `${
                        gpaSummary.effectiveGpa !== null
                          ? Math.min(100, Math.round((gpaSummary.effectiveGpa / 4) * 100))
                          : 0
                      }%`,
                    }}
                  />
                </div>

                {renderBenchmarks(gpaSummary.effectiveGpa, gpaSummary.avgPctApprox)}
              </div>
            </div>
          ) : (
            /* Quick Percentage <-> 4.0 Converter */
            <div className="rounded-2xl border border-[#DFE6F2] bg-white p-6 shadow-[0_2px_12px_-4px_rgba(17,27,51,0.06)] sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EEF2FA] pb-4">
                <div className="flex items-center gap-2 text-[12.5px]">
                  <label htmlFor="gpa-conv-scale" className="font-bold text-[#5A6B86]">
                    {isMn ? 'Шкала:' : 'Scale:'}
                  </label>
                  <select
                    id="gpa-conv-scale"
                    value={gpaScale}
                    onChange={(e) => onSetGpaScale(e.target.value as 'mn_uni' | 'intl')}
                    className="rounded-xl border border-[#DCE4F2] bg-[#F5F8FD] px-3 py-1.5 text-[12.5px] font-bold text-[#111B33] focus:border-[#2563EB] focus:bg-white focus:outline-none"
                  >
                    <option value="mn_uni">
                      {isMn ? GPA_SCALES.mn_uni.name_mn : GPA_SCALES.mn_uni.name_en}
                    </option>
                    <option value="intl">
                      {isMn ? GPA_SCALES.intl.name_mn : GPA_SCALES.intl.name_en}
                    </option>
                  </select>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <label htmlFor="quick-pct" className="block text-[13px] font-bold text-[#1E293B]">
                    {isMn ? 'ЕБС / Дүнгийн хуулбарын хувь (0–100%)' : 'Transcript Percentage (0–100%)'}
                  </label>
                  <input
                    id="quick-pct"
                    type="number"
                    min={0}
                    max={100}
                    step={0.5}
                    value={quickPct}
                    onChange={(e) => onUpdateQuickPct(e.target.value)}
                    className="mt-2 w-full rounded-xl border border-[#DCE4F2] bg-[#F5F8FD] px-3.5 py-2.5 font-mono text-[16px] font-bold text-[#111B33] tabular-nums focus:border-[#2563EB] focus:bg-white focus:outline-none"
                  />
                  <input
                    type="range"
                    min={50}
                    max={100}
                    step={0.5}
                    value={Number.isFinite(quickPctNum) ? Math.max(50, Math.min(100, quickPctNum)) : 88}
                    onChange={(e) => onUpdateQuickPct(e.target.value)}
                    aria-label="Percentage slider"
                    className="edu-slider mt-3 w-full"
                  />
                </div>

                <div>
                  <label htmlFor="quick-gpa" className="block text-[13px] font-bold text-[#1E293B]">
                    {isMn ? 'Эсвэл 4.0 голч оруулах' : 'Or Enter 4.0 GPA'}
                  </label>
                  <input
                    id="quick-gpa"
                    type="number"
                    min={0}
                    max={4}
                    step={0.1}
                    value={quickEntry ? quickEntry.points.toFixed(1) : ''}
                    onChange={(e) => {
                      const entry = getScaleEntryByGpaValue(parseFloat(e.target.value), scale);
                      if (entry) {
                        onUpdateQuickGpa(String(Math.round((entry.minPct + entry.maxPct) / 2)));
                      }
                    }}
                    className="mt-2 w-full rounded-xl border border-[#DCE4F2] bg-[#F5F8FD] px-3.5 py-2.5 font-mono text-[16px] font-bold text-[#111B33] tabular-nums focus:border-[#2563EB] focus:bg-white focus:outline-none"
                  />
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {[75, 80, 85, 92, 96].map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => onUpdateQuickPct(String(p))}
                        className="rounded-lg border border-[#DCE4F2] bg-[#F5F8FD] px-2.5 py-1 font-mono text-[12px] font-bold text-[#1E293B] transition-colors hover:border-[#2563EB] hover:bg-[#2563EB] hover:text-white"
                      >
                        {p}%
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-6 border-t border-[#E7EDF7] pt-6">
                {quickEntry ? (
                  <>
                    <div className="flex flex-wrap items-end justify-between gap-4">
                      <div>
                        <div className="text-[12px] font-semibold text-[#5A6B86]">
                          {isMn ? 'Хөрвүүлсэн 4.0 голч' : 'Converted 4.0 GPA'}
                        </div>
                        <div className="mt-1 flex items-baseline gap-2">
                          <span className="font-serif text-[42px] font-extrabold leading-none text-[#2563EB] tabular-nums">
                            {quickEntry.points.toFixed(2)}
                          </span>
                          <span className="font-mono text-[15px] text-[#5A6B86]">
                            / 4.00 · {quickEntry.letter}
                          </span>
                        </div>
                      </div>
                      <div className="text-left sm:text-right">
                        <div className={`text-[13.5px] font-bold ${standingQuick.color}`}>
                          {standingQuick.label}
                        </div>
                        <div className="mt-1 font-mono text-[12px] text-[#5A6B86] tabular-nums">
                          {quickPctNum.toFixed(1)}%
                          {quickLinear !== null && (
                            <span> · {isMn ? 'Шугаман:' : 'Linear:'} {quickLinear.toFixed(2)}</span>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="mt-4 h-3 w-full overflow-hidden rounded-full bg-[#E6EDF8]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#2563EB] to-[#0CA678] transition-all duration-200"
                        style={{ width: `${Math.round((quickEntry.points / 4) * 100)}%` }}
                      />
                    </div>
                    {renderBenchmarks(quickEntry.points, quickPctNum)}
                  </>
                ) : (
                  <p className="text-[13px] font-medium text-red-600">
                    {isMn ? '0–100 хооронд хувь оруулна уу.' : 'Please enter a percentage between 0 and 100.'}
                  </p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Right Sidebar: Aesthetic Study Desk Artwork + Active Scale Table & Formula */}
        <aside className="space-y-5 lg:col-span-4">
          <div className="overflow-hidden rounded-2xl border border-[#DFE6F2] bg-white shadow-[0_2px_12px_-4px_rgba(17,27,51,0.06)]">
            <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-[#EEF2FA] bg-[#F6F9FE]">
              <StudyDeskDoodle className="h-full w-full" />
            </div>
            <div className="p-5">
              <h2 className="font-serif text-[16px] font-bold text-[#111B33]">
                {isMn ? 'Үнэлгээний шкала' : 'Active Grading Scale'}
              </h2>
              <p className="mt-1 text-[12px] text-[#5A6B86]">
                {isMn ? scale.name_mn : scale.name_en}
              </p>
              <table className="mt-4 w-full border-collapse text-left text-[12.5px]">
                <thead>
                  <tr className="border-b border-[#E7EDF7] text-[11px] font-bold text-[#8A99B2]">
                    <th className="py-1.5">{isMn ? 'Үсэг' : 'Grade'}</th>
                    <th className="py-1.5">{isMn ? 'Хувь' : 'Percent'}</th>
                    <th className="py-1.5 text-right">{isMn ? 'Оноо' : 'Points'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF2FA] font-mono tabular-nums">
                  {scale.rows.map((r) => (
                    <tr key={r.letter}>
                      <td className="py-1.5 font-bold text-[#111B33]">{r.letter}</td>
                      <td className="py-1.5 text-[#5A6B86]">
                        {r.minPct}–{r.maxPct}%
                      </td>
                      <td className="py-1.5 text-right font-bold text-[#2563EB]">
                        {r.points.toFixed(1)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="rounded-2xl border border-[#DFE6F2] bg-[#FAFBFD] p-5 text-[12.5px] text-[#5A6B86]">
            <div className="font-bold text-[#111B33]">
              {isMn ? 'Голч хэрхэн бодогддог вэ?' : 'Weighted GPA Formula'}
            </div>
            <p className="mt-1.5 leading-relaxed">
              {isMn
                ? 'Жигнэсэн голч = Σ(Кредит × Дүнгийн оноо) ÷ Нийт кредит. Кредит өндөртэй хичээл голчид илүү жин дарна.'
                : 'Weighted GPA = Σ(Credits × Grade Points) ÷ Total Credits. Higher-credit courses carry proportionally greater weight.'}
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
};
