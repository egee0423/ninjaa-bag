import React from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  ExternalLink,
  XCircle,
} from 'lucide-react';
import { EXAM_EQUIVALENCY, UNIVERSITIES } from '../data/eduguideData';
import { Lang } from '../types';
import { findIeltsRow, findSatRow, interpolateSatScore } from '../utils/calculations';

import { GlobalScholarshipDoodle } from './Doodles';

interface EquivalencyViewProps {
  lang: Lang;
  eqMode: 'calc' | 'guide';
  onSetEqMode: (mode: 'calc' | 'guide') => void;
  eqExam: 'ielts' | 'sat';
  onSetEqExam: (exam: 'ielts' | 'sat') => void;
  ieltsScore: string;
  onChangeIelts: (val: string) => void;
  satMath: string;
  onChangeSatMath: (val: string) => void;
  satRw: string;
  onChangeSatRw: (val: string) => void;
  eqDocChecks: number[];
  onToggleEqDoc: (idx: number) => void;
  onApplyToEyesh: (slot: 'core' | 'sec' | 'both', scoreA: number, scoreB?: number) => void;
}

export const EquivalencyView: React.FC<EquivalencyViewProps> = ({
  lang,
  eqMode,
  onSetEqMode,
  eqExam,
  onSetEqExam,
  ieltsScore,
  onChangeIelts,
  satMath,
  onChangeSatMath,
  satRw,
  onChangeSatRw,
  eqDocChecks,
  onToggleEqDoc,
  onApplyToEyesh,
}) => {
  const isMn = lang === 'mn';

  const ieltsNum = parseFloat(ieltsScore);
  const ieltsRow = findIeltsRow(ieltsNum);
  const satMathNum = parseInt(satMath, 10);
  const satRwNum = parseInt(satRw, 10);
  const mathRow = findSatRow(satMathNum);
  const rwRow = findSatRow(satRwNum);
  const mathEst = interpolateSatScore(satMathNum, mathRow);
  const rwEst = interpolateSatScore(satRwNum, rwRow);
  const bothSatOk = Boolean(mathRow?.qualified && rwRow?.qualified);
  const weightedSat = bothSatOk ? Math.round(mathEst * 0.7 + rwEst * 0.3) : null;

  const tableRows = eqExam === 'ielts' ? EXAM_EQUIVALENCY.ielts : EXAM_EQUIVALENCY.satSection;
  const steps = isMn ? EXAM_EQUIVALENCY.steps_mn : EXAM_EQUIVALENCY.steps_en;
  const docs = isMn ? EXAM_EQUIVALENCY.docs_mn : EXAM_EQUIVALENCY.docs_en;
  const tips = isMn ? EXAM_EQUIVALENCY.tips_mn : EXAM_EQUIVALENCY.tips_en;

  const rulesList = isMn
    ? [
        { k: 'Хүлээн зөвшөөрөх шалгалт', v: 'IELTS, SAT, TOEFL iBT, PTE, Cambridge, IB' },
        { k: 'Дүйцэх хичээл', v: 'Англи хэл (IELTS / SAT R&W) ба Математик (SAT Math)' },
        { k: 'Хамгийн бага оноо', v: 'IELTS 5.0+ · SAT хэсэг тус бүр 501+' },
        { k: 'Хүчинтэй хугацаа', v: 'Шалгалт өгснөөс хойш 2 жил' },
        { k: 'Хүсэлтийн хугацаа', v: 'ЭЕШ эхлэхээс ажлын 15+ хоногийн өмнө' },
        { k: 'Хянах хугацаа', v: 'Ажлын 10 хоногт цахим батламж олгоно' },
        { k: 'Заавал шаардах нэмэлт', v: 'Монгол хэл бичгийн шалгалт (400+)' },
      ]
    : [
        { k: 'Accepted Exams', v: 'IELTS, SAT, TOEFL iBT, PTE, Cambridge, IB' },
        { k: 'Eligible Subjects', v: 'English (IELTS / SAT R&W) & Math (SAT Math)' },
        { k: 'Minimum Threshold', v: 'IELTS 5.0+ · SAT 501+ per section' },
        { k: 'Score Validity', v: 'Within 2 years of test date' },
        { k: 'Application Window', v: '15+ working days before EYESH begins' },
        { k: 'Review Time', v: '10 working days for digital certificate' },
        { k: 'Mandatory Exam', v: 'Mongolian Language & Script (400+)' },
      ];

  return (
    <div className="animate-panel space-y-7">
      {/* Header + Mode Switch */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#DFE6F2] pb-5">
        <div>
          <p className="text-[12px] font-bold text-[#F9603E]">
            {isMn
              ? 'БҮТ (eec.mn) Журам · Дүйцүүлэлтийн хүснэгт ба 5 алхам'
              : 'EEC (eec.mn) Rules · Score Conversion & 5-Step Guide'}
          </p>
          <h1 className="mt-1 font-serif text-[28px] font-extrabold text-[#111B33] sm:text-[32px]">
            {isMn ? 'IELTS ба SAT → ЭЕШ оноо дүйцүүлэх' : 'IELTS & SAT → EYESH Equivalency'}
          </h1>
        </div>

        <div className="inline-flex rounded-xl border border-[#DCE4F2] bg-[#EEF3FB] p-1" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={eqMode === 'calc'}
            onClick={() => onSetEqMode('calc')}
            className={`rounded-lg px-3.5 py-1.5 text-[12.5px] font-bold transition-colors whitespace-nowrap ${
              eqMode === 'calc' ? 'bg-white text-[#2563EB] shadow-xs' : 'text-[#5A6B86] hover:text-[#111B33]'
            }`}
          >
            {isMn ? 'Оноо шалгагч' : 'Score Checker'}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={eqMode === 'guide'}
            onClick={() => onSetEqMode('guide')}
            className={`rounded-lg px-3.5 py-1.5 text-[12.5px] font-bold transition-colors whitespace-nowrap ${
              eqMode === 'guide' ? 'bg-white text-[#2563EB] shadow-xs' : 'text-[#5A6B86] hover:text-[#111B33]'
            }`}
          >
            {isMn ? 'Хэрхэн дүйцүүлэх заавар' : 'How to Submit Guide'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Main Column */}
        <div className="lg:col-span-8">
          {eqMode === 'calc' ? (
            <div className="rounded-2xl border border-[#DFE6F2] bg-white p-6 shadow-[0_2px_12px_-4px_rgba(17,27,51,0.06)] sm:p-7">
              {/* Exam Type Selector */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EEF2FA] pb-4">
                <div className="inline-flex rounded-xl border border-[#DCE4F2] bg-[#EEF3FB] p-0.5">
                  <button
                    type="button"
                    onClick={() => onSetEqExam('ielts')}
                    className={`rounded-lg px-3.5 py-1.5 text-[12.5px] font-bold transition-colors ${
                      eqExam === 'ielts' ? 'bg-white text-[#2563EB] shadow-xs' : 'text-[#5A6B86]'
                    }`}
                  >
                    {isMn ? 'IELTS (Англи хэл)' : 'IELTS (English)'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onSetEqExam('sat')}
                    className={`rounded-lg px-3.5 py-1.5 text-[12.5px] font-bold transition-colors ${
                      eqExam === 'sat' ? 'bg-white text-[#2563EB] shadow-xs' : 'text-[#5A6B86]'
                    }`}
                  >
                    {isMn ? 'SAT (Математик & Англи хэл)' : 'SAT (Math & English)'}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => onSetEqMode('guide')}
                  className="inline-flex items-center gap-1 text-[12.5px] font-bold text-[#2563EB] transition-colors hover:text-[#1D4ED8]"
                >
                  {isMn ? 'Хүсэлт илгээх заавар' : 'Submission guide'}
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>

              {/* Exam Inputs */}
              {eqExam === 'ielts' ? (
                <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <div>
                    <label htmlFor="eq-ielts" className="block text-[13px] font-bold text-[#1E293B]">
                      {isMn ? 'IELTS Overall оноо (0.0–9.0)' : 'IELTS Overall Band (0.0–9.0)'}
                    </label>
                    <input
                      id="eq-ielts"
                      type="number"
                      min={0}
                      max={9}
                      step={0.5}
                      value={ieltsScore}
                      onChange={(e) => onChangeIelts(e.target.value)}
                      className="mt-2 w-full rounded-xl border border-[#DCE4F2] bg-[#F5F8FD] px-3.5 py-2.5 font-mono text-[16px] font-bold text-[#111B33] tabular-nums focus:border-[#2563EB] focus:bg-white focus:outline-none"
                    />
                    <input
                      type="range"
                      min={4}
                      max={9}
                      step={0.5}
                      value={Number.isFinite(ieltsNum) ? Math.max(4, Math.min(9, ieltsNum)) : 6.5}
                      onChange={(e) => onChangeIelts(e.target.value)}
                      aria-label="IELTS slider"
                      className="edu-slider mt-3 w-full"
                    />
                  </div>
                  <div>
                    <div className="text-[13px] font-bold text-[#1E293B]">
                      {isMn ? 'Түгээмэл оноо сонгох' : 'Quick Band Presets'}
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {[5.0, 5.5, 6.0, 6.5, 7.0, 7.5, 8.0].map((v) => (
                        <button
                          key={v}
                          type="button"
                          onClick={() => onChangeIelts(v.toFixed(1))}
                          className={`rounded-lg border px-2.5 py-1 font-mono text-[12px] font-bold tabular-nums transition-colors ${
                            Math.abs(ieltsNum - v) < 0.01
                              ? 'border-[#2563EB] bg-[#2563EB] text-white'
                              : 'border-[#DCE4F2] bg-[#F5F8FD] text-[#1E293B] hover:border-[#2563EB]'
                          }`}
                        >
                          {v.toFixed(1)}
                        </button>
                      ))}
                    </div>
                    <p className="mt-3 text-[12px] text-[#5A6B86]">
                      {isMn
                        ? 'IELTS 5.0 болон түүнээс дээш оноо нь ЭЕШ-ын Англи хэлний хичээлд дүйцнэ.'
                        : 'IELTS 5.0 and above converts to the national EYESH English exam.'}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <div>
                    <label htmlFor="eq-sat-math" className="block text-[13px] font-bold text-[#1E293B]">
                      {isMn ? 'SAT Math (Математик: 200–800)' : 'SAT Math Section (200–800)'}
                    </label>
                    <input
                      id="eq-sat-math"
                      type="number"
                      min={200}
                      max={800}
                      step={10}
                      value={satMath}
                      onChange={(e) => onChangeSatMath(e.target.value)}
                      className="mt-2 w-full rounded-xl border border-[#DCE4F2] bg-[#F5F8FD] px-3.5 py-2.5 font-mono text-[16px] font-bold text-[#111B33] tabular-nums focus:border-[#2563EB] focus:bg-white focus:outline-none"
                    />
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {[520, 600, 660, 720, 780].map((v) => (
                        <button
                          key={v}
                          type="button"
                          onClick={() => onChangeSatMath(String(v))}
                          className="rounded-lg border border-[#DCE4F2] bg-[#F5F8FD] px-2.5 py-1 font-mono text-[12px] font-bold text-[#1E293B] transition-colors hover:border-[#2563EB] hover:bg-[#2563EB] hover:text-white"
                        >
                          {v}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label htmlFor="eq-sat-rw" className="block text-[13px] font-bold text-[#1E293B]">
                      {isMn ? 'SAT Reading & Writing (200–800)' : 'SAT Reading & Writing (200–800)'}
                    </label>
                    <input
                      id="eq-sat-rw"
                      type="number"
                      min={200}
                      max={800}
                      step={10}
                      value={satRw}
                      onChange={(e) => onChangeSatRw(e.target.value)}
                      className="mt-2 w-full rounded-xl border border-[#DCE4F2] bg-[#F5F8FD] px-3.5 py-2.5 font-mono text-[16px] font-bold text-[#111B33] tabular-nums focus:border-[#2563EB] focus:bg-white focus:outline-none"
                    />
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {[520, 580, 640, 700, 760].map((v) => (
                        <button
                          key={v}
                          type="button"
                          onClick={() => onChangeSatRw(String(v))}
                          className="rounded-lg border border-[#DCE4F2] bg-[#F5F8FD] px-2.5 py-1 font-mono text-[12px] font-bold text-[#1E293B] transition-colors hover:border-[#2563EB] hover:bg-[#2563EB] hover:text-white"
                        >
                          {v}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Live Result Display */}
              <div className="mt-6 border-t border-[#E7EDF7] pt-6">
                {eqExam === 'ielts' ? (
                  ieltsRow ? (
                    <div>
                      <div className="flex flex-wrap items-end justify-between gap-4">
                        <div>
                          <div className="text-[12px] font-semibold text-[#5A6B86]">
                            {isMn ? 'ЭЕШ Англи хэл — Дүйцэх жишиг оноо' : 'Estimated EYESH English Score'}
                          </div>
                          <div className="mt-1 flex items-baseline gap-2">
                            <span className="font-serif text-[36px] font-extrabold leading-none text-[#2563EB] tabular-nums">
                              {ieltsRow.qualified
                                ? `${ieltsRow.eyeshMin}–${ieltsRow.eyeshMax}`
                                : isMn
                                ? 'Дүйцэхгүй'
                                : 'Not Eligible'}
                            </span>
                            {ieltsRow.qualified && (
                              <span className="font-mono text-[14px] text-[#5A6B86]">
                                / 800 · {ieltsRow.grade}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="text-left sm:text-right">
                          <span
                            className={`inline-flex items-center gap-1.5 text-[13.5px] font-bold ${
                              ieltsRow.qualified ? 'text-[#0CA678]' : 'text-[#E11D48]'
                            }`}
                          >
                            {ieltsRow.qualified ? (
                              <CheckCircle2 className="h-4 w-4" />
                            ) : (
                              <XCircle className="h-4 w-4" />
                            )}
                            {ieltsRow.qualified
                              ? isMn
                                ? `Дүйцнэ (${ieltsRow.pct})`
                                : `Qualifies (${ieltsRow.pct})`
                              : isMn
                              ? '5.0+ шаардлагатай'
                              : 'Requires 5.0+'}
                          </span>
                          {ieltsRow.qualified && (
                            <div className="mt-1 font-mono text-[12px] text-[#5A6B86] tabular-nums">
                              {isMn ? 'Дундаж:' : 'Midpoint:'} ~{ieltsRow.eyeshMid} ·{' '}
                              {isMn ? 'Тэнцэх сургууль:' : 'Eligible:'}{' '}
                              {UNIVERSITIES.filter((u) => ieltsRow.eyeshMid >= u.threshold).length}/
                              {UNIVERSITIES.length}
                            </div>
                          )}
                        </div>
                      </div>

                      <p className="mt-3 text-[13px] text-[#5A6B86]">
                        {isMn ? ieltsRow.note_mn : ieltsRow.note_en}
                      </p>

                      {ieltsRow.qualified && (
                        <div className="mt-4 flex flex-wrap gap-2.5">
                          <button
                            type="button"
                            onClick={() => onApplyToEyesh('core', ieltsRow.eyeshMid)}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-[#2563EB] px-4 py-2 text-[12.5px] font-bold text-white shadow-sm shadow-blue-600/20 transition-colors hover:bg-[#1D4ED8]"
                          >
                            {isMn
                              ? `Суурь (70%)-д ~${ieltsRow.eyeshMid} оруулах`
                              : `Apply ~${ieltsRow.eyeshMid} to Core (70%)`}
                            <ArrowRight className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onApplyToEyesh('sec', ieltsRow.eyeshMid)}
                            className="rounded-xl border border-[#DCE4F2] px-4 py-2 text-[12.5px] font-bold text-[#334155] transition-colors hover:border-[#2563EB] hover:text-[#2563EB]"
                          >
                            {isMn
                              ? `Дагалдах (30%)-д ~${ieltsRow.eyeshMid} оруулах`
                              : `Apply ~${ieltsRow.eyeshMid} to Secondary (30%)`}
                          </button>
                        </div>
                      )}
                    </div>
                  ) : (
                    <p className="text-[13px] font-medium text-red-600">
                      {isMn ? 'IELTS оноо 0.0–9.0 хооронд байх ёстой.' : 'IELTS score must be between 0.0 and 9.0.'}
                    </p>
                  )
                ) : mathRow && rwRow ? (
                  <div>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div className="rounded-xl border border-[#DCE4F2] bg-[#F7FAFF] p-4">
                        <div className="text-[12px] font-semibold text-[#5A6B86]">
                          {isMn ? 'SAT Math → ЭЕШ Математик' : 'SAT Math → EYESH Math'}
                        </div>
                        <div className="mt-1 font-serif text-[22px] font-extrabold text-[#111B33] tabular-nums">
                          {mathRow.qualified
                            ? `${mathRow.eyeshMin}–${mathRow.eyeshMax} (~${mathEst})`
                            : isMn
                            ? 'Дүйцэхгүй'
                            : 'Not Eligible'}
                        </div>
                        <div
                          className={`mt-1 text-[12px] font-bold ${
                            mathRow.qualified ? 'text-[#0CA678]' : 'text-[#E11D48]'
                          }`}
                        >
                          {mathRow.qualified
                            ? `${isMn ? 'Үнэлгээ' : 'Grade'}: ${mathRow.grade} (${mathRow.pct})`
                            : isMn
                            ? 'Хэсгийн оноо 501+ шаардлагатай'
                            : 'Requires 501+'}
                        </div>
                      </div>

                      <div className="rounded-xl border border-[#DCE4F2] bg-[#F7FAFF] p-4">
                        <div className="text-[12px] font-semibold text-[#5A6B86]">
                          {isMn ? 'SAT R&W → ЭЕШ Англи хэл' : 'SAT R&W → EYESH English'}
                        </div>
                        <div className="mt-1 font-serif text-[22px] font-extrabold text-[#111B33] tabular-nums">
                          {rwRow.qualified
                            ? `${rwRow.eyeshMin}–${rwRow.eyeshMax} (~${rwEst})`
                            : isMn
                            ? 'Дүйцэхгүй'
                            : 'Not Eligible'}
                        </div>
                        <div
                          className={`mt-1 text-[12px] font-bold ${
                            rwRow.qualified ? 'text-[#0CA678]' : 'text-[#E11D48]'
                          }`}
                        >
                          {rwRow.qualified
                            ? `${isMn ? 'Үнэлгээ' : 'Grade'}: ${rwRow.grade} (${rwRow.pct})`
                            : isMn
                            ? 'Хэсгийн оноо 501+ шаардлагатай'
                            : 'Requires 501+'}
                        </div>
                      </div>
                    </div>

                    <div className="mt-3 text-[13px] text-[#5A6B86]">
                      {isMn ? 'Нийт SAT: ' : 'Total SAT: '}
                      <strong className="font-mono text-[#111B33] tabular-nums">
                        {satMathNum + satRwNum} / 1600
                      </strong>
                      {weightedSat !== null && (
                        <span>
                          {' '}
                          · {isMn ? 'Жигнэсэн ЭЕШ (70/30): ' : 'Weighted EYESH (70/30): '}
                          <strong className="font-mono text-[#2563EB] tabular-nums">
                            ~{weightedSat} / 800
                          </strong>
                        </span>
                      )}
                    </div>

                    <div className="mt-4 flex flex-wrap gap-2.5">
                      {bothSatOk && (
                        <button
                          type="button"
                          onClick={() => onApplyToEyesh('both', mathEst, rwEst)}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-[#2563EB] px-4 py-2 text-[12.5px] font-bold text-white shadow-sm shadow-blue-600/20 transition-colors hover:bg-[#1D4ED8]"
                        >
                          {isMn
                            ? `ЭЕШ-д оруулах (${mathEst} / ${rwEst})`
                            : `Apply to EYESH (${mathEst} / ${rwEst})`}
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      )}
                      {mathRow.qualified && !rwRow.qualified && (
                        <button
                          type="button"
                          onClick={() => onApplyToEyesh('core', mathEst)}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-[#2563EB] px-4 py-2 text-[12.5px] font-bold text-white transition-colors hover:bg-[#1D4ED8]"
                        >
                          {isMn
                            ? `Математикийг Суурьт оруулах (~${mathEst})`
                            : `Use Math (~${mathEst}) as Core`}
                        </button>
                      )}
                      {rwRow.qualified && !mathRow.qualified && (
                        <button
                          type="button"
                          onClick={() => onApplyToEyesh('sec', rwEst)}
                          className="rounded-xl border border-[#DCE4F2] px-4 py-2 text-[12.5px] font-bold text-[#334155] transition-colors hover:border-[#2563EB] hover:text-[#2563EB]"
                        >
                          {isMn
                            ? `Англи хэлийг Дагалдахад оруулах (~${rwEst})`
                            : `Use English (~${rwEst}) as Secondary`}
                        </button>
                      )}
                    </div>
                  </div>
                ) : (
                  <p className="text-[13px] font-medium text-red-600">
                    {isMn
                      ? 'SAT хэсгийн оноо 200–800 хооронд байх ёстой.'
                      : 'Each SAT section score must be between 200 and 800.'}
                  </p>
                )}
              </div>

              {/* Reference Conversion Table with Active Band Highlight */}
              <div className="mt-7 border-t border-[#E7EDF7] pt-6">
                <h2 className="text-[14px] font-bold text-[#111B33]">
                  {eqExam === 'ielts'
                    ? isMn
                      ? 'IELTS → ЭЕШ Англи хэл дүйцүүлэлтийн жишиг хүснэгт'
                      : 'IELTS → EYESH English Reference Table'
                    : isMn
                    ? 'SAT (хэсэг тус бүр) → ЭЕШ дүйцүүлэлтийн жишиг хүснэгт'
                    : 'SAT Section → EYESH Reference Table'}
                </h2>

                <div className="mt-3 overflow-x-auto rounded-xl border border-[#DFE6F2]">
                  <table className="w-full min-w-[460px] border-collapse text-left text-[13px]">
                    <thead>
                      <tr className="border-b border-[#E7EDF7] bg-[#FAFBFD] text-[11.5px] font-bold text-[#5A6B86]">
                        <th className="px-4 py-2.5">
                          {eqExam === 'ielts' ? (isMn ? 'IELTS Оноо' : 'IELTS Band') : isMn ? 'SAT Хэсэг' : 'SAT Section'}
                        </th>
                        <th className="px-4 py-2.5">{isMn ? 'БҮТ Үсэг' : 'EEC Grade'}</th>
                        <th className="px-4 py-2.5">{isMn ? 'Гүйцэтгэл' : 'Percent'}</th>
                        <th className="px-4 py-2.5 text-right">{isMn ? 'Жишиг ЭЕШ' : 'Est. EYESH'}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EEF2FA] font-mono tabular-nums">
                      {tableRows.map((r) => {
                        let isActive = false;
                        if (eqExam === 'ielts' && Number.isFinite(ieltsNum)) {
                          const rounded = Math.round(ieltsNum * 2) / 2;
                          isActive = rounded >= r.min && rounded <= r.max;
                        } else if (eqExam === 'sat') {
                          isActive =
                            (Number.isFinite(satMathNum) && satMathNum >= r.min && satMathNum <= r.max) ||
                            (Number.isFinite(satRwNum) && satRwNum >= r.min && satRwNum <= r.max);
                        }
                        return (
                          <tr
                            key={r.label}
                            className={isActive ? 'bg-[#EFF6FF] font-semibold' : ''}
                          >
                            <td className="px-4 py-2.5 font-bold text-[#111B33]">{r.label}</td>
                            <td className={`px-4 py-2.5 font-bold ${r.qualified ? 'text-[#0CA678]' : 'text-[#8A99B2]'}`}>
                              {r.grade}
                            </td>
                            <td className="px-4 py-2.5 text-[#5A6B86]">{r.pct}</td>
                            <td className="px-4 py-2.5 text-right font-bold text-[#2563EB]">
                              {r.qualified
                                ? `${r.eyeshMin}–${r.eyeshMax}`
                                : isMn
                                ? 'Дүйцэхгүй'
                                : 'N/A'}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <p className="mt-3 text-[12px] leading-relaxed text-[#5A6B86]">
                  {isMn
                    ? 'Тайлбар: БҮТ нь үсгэн үнэлгээ ба гүйцэтгэлийн хувийг тухайн жилийн шалгуулагчдын амжилтын индексээр 200–800 хэмжээст оноонд шилжүүлдэг тул жишиг оноо ±15–25 оноогоор хэлбэлзэж болно.'
                    : 'Note: EEC scales official grades to 200–800 annually based on national cohort distribution, so scaled estimates may vary slightly. Verify exact values on eec.mn.'}
                </p>
              </div>
            </div>
          ) : (
            /* 5-Step Submission Guide & Checklist */
            <div className="rounded-2xl border border-[#DFE6F2] bg-white p-6 shadow-[0_2px_12px_-4px_rgba(17,27,51,0.06)] sm:p-7">
              <div className="flex items-center justify-between gap-3 border-b border-[#EEF2FA] pb-4">
                <h2 className="font-serif text-[20px] font-extrabold text-[#111B33]">
                  {isMn ? 'БҮТ (eec.mn)-ээр дүйцүүлэх 5 алхам' : '5 Steps to Submit via EEC (eec.mn)'}
                </h2>
                <button
                  type="button"
                  onClick={() => onSetEqMode('calc')}
                  className="text-[12.5px] font-bold text-[#2563EB] transition-colors hover:text-[#1D4ED8]"
                >
                  {isMn ? '← Оноо шалгагч' : '← Score Checker'}
                </button>
              </div>

              <ol className="mt-5 space-y-4">
                {steps.map((s, idx) => (
                  <li key={s.t} className="grid grid-cols-1 gap-1 sm:grid-cols-12 sm:gap-4">
                    <div className="font-mono text-[12px] font-bold text-[#F9603E] sm:col-span-2">
                      0{idx + 1}. {s.time}
                    </div>
                    <div className="sm:col-span-10">
                      <h3 className="text-[14px] font-bold text-[#111B33]">{s.t}</h3>
                      <p className="mt-0.5 text-[13px] leading-relaxed text-[#5A6B86]">{s.d}</p>
                    </div>
                  </li>
                ))}
              </ol>

              {/* Document Checklist */}
              <div className="mt-7 border-t border-[#E7EDF7] pt-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-[14px] font-bold text-[#111B33]">
                    {isMn ? 'Бүрдүүлэх бичиг баримт' : 'Required Documents'}
                  </h3>
                  <span className="font-mono text-[12px] font-bold text-[#0CA678] tabular-nums">
                    {eqDocChecks.length} / {docs.length}
                  </span>
                </div>
                <ul className="mt-3 space-y-2">
                  {docs.map((doc, idx) => {
                    const checked = eqDocChecks.includes(idx);
                    return (
                      <li key={doc}>
                        <button
                          type="button"
                          onClick={() => onToggleEqDoc(idx)}
                          className={`flex w-full items-start gap-3 rounded-xl border px-3.5 py-2.5 text-left text-[13.5px] transition-colors ${
                            checked
                              ? 'border-[#A7F3D0] bg-[#ECFDF5] text-[#5A6B86]'
                              : 'border-[#DCE4F2] bg-white text-[#111B33] hover:border-[#2563EB]'
                          }`}
                        >
                          <span
                            className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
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

              {/* Practical Tips */}
              <div className="mt-7 border-t border-[#E7EDF7] pt-6">
                <h3 className="text-[14px] font-bold text-[#111B33]">
                  {isMn ? 'Анхаарах зүйлс ба зөвлөгөө' : 'Practical Tips & Pitfalls'}
                </h3>
                <ol className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {tips.map((tip, i) => (
                    <li
                      key={tip}
                      className="rounded-xl border border-[#DCE4F2] bg-[#F7FAFF] p-4 text-[13px] leading-relaxed text-[#334155]"
                    >
                      <span className="mr-2 font-mono text-[12px] font-bold text-[#2563EB]">
                        0{i + 1}.
                      </span>
                      {tip}
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          )}
        </div>

        {/* Right Sidebar: Study Desk Visual + Official EEC Conditions */}
        <aside className="space-y-5 lg:col-span-4">
          <div className="overflow-hidden rounded-2xl border border-[#DFE6F2] bg-white shadow-[0_2px_12px_-4px_rgba(17,27,51,0.06)]">
            <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-[#EEF2FA] bg-[#FFF8F5]">
              <GlobalScholarshipDoodle className="h-full w-full" />
            </div>
            <div className="p-5">
              <h2 className="font-serif text-[16px] font-bold text-[#111B33]">
                {isMn ? 'Дүйцүүлэлтийн гол нөхцөл' : 'Official EEC Conditions'}
              </h2>
              <p className="mt-1 text-[12px] text-[#5A6B86]">
                {isMn ? 'БШУС-ын А/66, А/69 тушаалын дагуу' : 'Per Ministry Orders A/66 & A/69'}
              </p>
              <dl className="mt-4 divide-y divide-[#EEF2FA] text-[12.5px]">
                {rulesList.map((it) => (
                  <div key={it.k} className="py-2.5">
                    <dt className="text-[11px] font-semibold text-[#8A99B2]">{it.k}</dt>
                    <dd className="mt-0.5 font-bold text-[#111B33]">{it.v}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-4 space-y-2 border-t border-[#E7EDF7] pt-4">
                <a
                  href="https://www.eec.mn"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#2563EB] px-3.5 py-2 text-[12.5px] font-bold text-white transition-colors hover:bg-[#1D4ED8]"
                >
                  eec.mn {isMn ? 'Дүйцүүлэлт' : 'Equivalency Portal'}
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
                <a
                  href="https://eyesh.eec.mn"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#DCE4F2] px-3.5 py-2 text-[12.5px] font-bold text-[#334155] transition-colors hover:border-[#2563EB] hover:text-[#2563EB]"
                >
                  eyesh.eec.mn {isMn ? 'ЭЕШ бүртгэл' : 'EYESH Registration'}
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50/80 p-4 text-[12.5px] text-amber-950">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <div>
              <div className="font-bold">{isMn ? 'Заавал анхаарах зүйл' : 'Mandatory Requirement'}</div>
              <p className="mt-1 leading-relaxed">
                {isMn
                  ? 'IELTS/SAT-аар оноогоо дүйцүүлсэн ч ЭЕШ-ын Монгол хэл бичгийн шалгалтыг (400+ оноо) заавал өгч тэнцсэн байх шаардлагатай.'
                  : 'Even when converting IELTS or SAT scores, you must still pass the Mongolian Language & Script exam (400+).'}
              </p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
