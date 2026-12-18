import React from 'react';
import { ArrowLeft, ArrowRight, RotateCcw } from 'lucide-react';
import {
  MAJORS,
  RIASEC_KEYS,
  RIASEC_PROFILES,
  RIASEC_QUESTIONS,
} from '../data/eduguideData';
import { Lang, MainTab, RiasecKey } from '../types';
import { computeRiasecScores } from '../utils/calculations';

import { CareerCompassDoodle } from './Doodles';

interface CareerViewProps {
  lang: Lang;
  careerMode: 'test' | 'manual';
  onSetCareerMode: (mode: 'test' | 'manual') => void;
  answers: (number | null)[];
  quizStep: number;
  onSubmitAnswer: (pts: number) => void;
  onPrevStep: () => void;
  onResetQuiz: () => void;
  manualDomain: RiasecKey;
  onSelectManualDomain: (key: RiasecKey) => void;
  manualMajor: string;
  onSelectManualMajor: (id: string) => void;
  onSelectTab: (tab: MainTab) => void;
}

const RiasecRadarChart: React.FC<{
  scores: Record<RiasecKey, number>;
  topKeys: RiasecKey[];
}> = ({ scores, topKeys }) => {
  const cx = 130;
  const cy = 120;
  const maxR = 82;
  const levels = [1, 2, 3, 4];

  const getPoint = (index: number, value: number) => {
    const angle = (Math.PI / 3) * index - Math.PI / 2;
    const r = (value / 4) * maxR;
    return {
      x: cx + r * Math.cos(angle),
      y: cy + r * Math.sin(angle),
    };
  };

  const dataPoints = RIASEC_KEYS.map((k, idx) => getPoint(idx, Math.max(0.25, scores[k])));
  const polygonStr = dataPoints.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');

  return (
    <svg
      viewBox="0 0 260 240"
      className="mx-auto w-full max-w-[260px]"
      role="img"
      aria-label="Holland RIASEC Radar Chart"
    >
      {levels.map((lvl) => {
        const pts = RIASEC_KEYS.map((_, i) => getPoint(i, lvl))
          .map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`)
          .join(' ');
        return (
          <polygon
            key={lvl}
            points={pts}
            fill="none"
            stroke="#DCE4F2"
            strokeWidth={lvl === 4 ? '1.35' : '1'}
          />
        );
      })}

      {RIASEC_KEYS.map((k, idx) => {
        const edge = getPoint(idx, 4);
        const labelPt = getPoint(idx, 4.75);
        const isTop = topKeys.includes(k);
        return (
          <g key={k}>
            <line x1={cx} y1={cy} x2={edge.x} y2={edge.y} stroke="#DCE4F2" strokeWidth="1" />
            <text
              x={labelPt.x}
              y={labelPt.y}
              textAnchor="middle"
              dominantBaseline="middle"
              className={`font-mono text-[12px] font-bold ${isTop ? 'fill-[#2563EB]' : 'fill-[#7B8CA6]'}`}
            >
              {k}
            </text>
          </g>
        );
      })}

      <polygon
        points={polygonStr}
        fill="rgba(37, 99, 235, 0.16)"
        stroke="#2563EB"
        strokeWidth="2.2"
      />

      {dataPoints.map((p, idx) => {
        const k = RIASEC_KEYS[idx];
        const isTop = topKeys.includes(k);
        return (
          <circle
            key={k}
            cx={p.x}
            cy={p.y}
            r={isTop ? 5 : 3.2}
            fill={isTop ? '#F9603E' : '#2563EB'}
            stroke="#FFFFFF"
            strokeWidth="1.8"
          />
        );
      })}
    </svg>
  );
};

export const CareerView: React.FC<CareerViewProps> = ({
  lang,
  careerMode,
  onSetCareerMode,
  answers,
  quizStep,
  onSubmitAnswer,
  onPrevStep,
  onResetQuiz,
  manualDomain,
  onSelectManualDomain,
  manualMajor,
  onSelectManualMajor,
  onSelectTab,
}) => {
  const isMn = lang === 'mn';
  const totalQ = RIASEC_QUESTIONS.length;
  const scores = computeRiasecScores(answers);
  const sortedScores = (Object.entries(scores) as [RiasecKey, number][]).sort((a, b) => b[1] - a[1]);

  const selectedProfile = RIASEC_PROFILES[manualDomain];
  const selectedMajorObj = MAJORS.find((m) => m.id === manualMajor) || null;

  return (
    <div className="animate-panel space-y-7">
      {/* Header + Segmented Mode Control */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#DFE6F2] pb-5">
        <div>
          <p className="text-[12px] font-bold text-[#F9603E]">
            {isMn ? 'Жон Холландын RIASEC аргачлал' : 'John Holland RIASEC Framework'}
          </p>
          <h1 className="mt-1 font-serif text-[28px] font-extrabold text-[#111B33] sm:text-[32px]">
            {isMn ? 'Мэргэжил сонгох хөтөч' : 'Career & Major Discovery'}
          </h1>
        </div>

        <div
          className="inline-flex rounded-xl border border-[#DCE4F2] bg-[#EEF3FB] p-1"
          role="tablist"
          aria-label="Career selection mode"
        >
          <button
            type="button"
            role="tab"
            aria-selected={careerMode === 'test'}
            onClick={() => onSetCareerMode('test')}
            className={`rounded-lg px-3.5 py-1.5 text-[13px] font-bold transition-colors whitespace-nowrap ${
              careerMode === 'test'
                ? 'bg-white text-[#2563EB] shadow-xs'
                : 'text-[#5A6B86] hover:text-[#111B33]'
            }`}
          >
            {isMn ? 'Сорил өгөх (12 асуулт)' : 'Take Assessment (12 items)'}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={careerMode === 'manual'}
            onClick={() => onSetCareerMode('manual')}
            className={`rounded-lg px-3.5 py-1.5 text-[13px] font-bold transition-colors whitespace-nowrap ${
              careerMode === 'manual'
                ? 'bg-white text-[#2563EB] shadow-xs'
                : 'text-[#5A6B86] hover:text-[#111B33]'
            }`}
          >
            {isMn ? 'Чиглэл өөрөө сонгох' : 'Self-Select Field'}
          </button>
        </div>
      </div>

      {/* Main Layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8">
          {careerMode === 'test' ? (
            quizStep < totalQ ? (
              <div className="rounded-2xl border border-[#DFE6F2] bg-white p-6 shadow-[0_2px_12px_-4px_rgba(17,27,51,0.06)] sm:p-8">
                <div className="flex items-center justify-between text-[12.5px]">
                  <span className="font-semibold text-[#5A6B86]">
                    {isMn ? 'Holland RIASEC үнэлгээ' : 'Holland RIASEC Assessment'}
                  </span>
                  <span className="font-mono font-bold text-[#2563EB] tabular-nums">
                    {quizStep + 1} / {totalQ}
                  </span>
                </div>

                <div
                  className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#E6EDF8]"
                  role="progressbar"
                  aria-valuenow={Math.round((quizStep / totalQ) * 100)}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#2563EB] to-[#0CA678] transition-all duration-200"
                    style={{ width: `${Math.round((quizStep / totalQ) * 100)}%` }}
                  />
                </div>

                <div className="mt-8 min-h-[84px]">
                  <div className="font-mono text-[12.5px] font-bold text-[#F9603E]">
                    {String(quizStep + 1).padStart(2, '0')}.
                  </div>
                  <p className="mt-1.5 font-serif text-[20px] font-bold leading-snug text-[#111B33] sm:text-[23px]">
                    {isMn ? RIASEC_QUESTIONS[quizStep].mn : RIASEC_QUESTIONS[quizStep].en}
                  </p>
                </div>

                <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {[
                    { pts: 2, mn: 'Маш их сонирхдог', en: 'Strongly Agree', sub: '2 pts' },
                    { pts: 1, mn: 'Дунд зэрэг', en: 'Somewhat Agree', sub: '1 pt' },
                    { pts: 0, mn: 'Сонирхдоггүй', en: 'Disagree', sub: '0 pts' },
                  ].map((opt) => {
                    const selected = answers[quizStep] === opt.pts;
                    return (
                      <button
                        key={opt.pts}
                        type="button"
                        onClick={() => onSubmitAnswer(opt.pts)}
                        className={`flex flex-col items-start rounded-xl border px-4 py-3.5 text-left transition-all ${
                          selected
                            ? 'border-[#2563EB] bg-[#2563EB] text-white shadow-sm shadow-blue-600/20'
                            : 'border-[#DCE4F2] bg-[#F7FAFF] text-[#111B33] hover:-translate-y-0.5 hover:border-[#2563EB] hover:bg-white'
                        }`}
                      >
                        <span className="text-[14px] font-bold">
                          {isMn ? opt.mn : opt.en}
                        </span>
                        <span
                          className={`mt-1 font-mono text-[11.5px] ${
                            selected ? 'text-blue-100' : 'text-[#7B8CA6]'
                          }`}
                        >
                          {opt.sub}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-8 flex items-center justify-between border-t border-[#EEF2FA] pt-5">
                  <button
                    type="button"
                    onClick={onPrevStep}
                    disabled={quizStep === 0}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCE4F2] px-3.5 py-2 text-[13px] font-bold text-[#334155] transition-colors hover:border-[#2563EB] hover:text-[#2563EB] disabled:opacity-40"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    {isMn ? 'Өмнөх асуулт' : 'Previous'}
                  </button>
                  <button
                    type="button"
                    onClick={onResetQuiz}
                    className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-[13px] font-semibold text-[#5A6B86] transition-colors hover:bg-[#F5F8FD] hover:text-[#111B33]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    {isMn ? 'Шинээр эхлэх' : 'Restart'}
                  </button>
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-[#DFE6F2] bg-white p-6 shadow-[0_2px_12px_-4px_rgba(17,27,51,0.06)] sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EEF2FA] pb-5">
                  <div>
                    <p className="text-[12px] font-bold text-[#0CA678]">
                      {isMn ? 'Мэргэжлийн профайл бэлэн боллоо' : 'Career Profile Complete'}
                    </p>
                    <h2 className="mt-1 font-serif text-[22px] font-extrabold text-[#111B33]">
                      {sortedScores[0][1] === 0
                        ? isMn
                          ? 'Бүх асуултад 0 оноо өгсөн байна — дахин оролдоно уу.'
                          : 'You scored 0 across all items — try retaking with your strongest interests.'
                        : isMn
                        ? `Давамгайлах код: ${sortedScores[0][0]}${sortedScores[1][0]} · ${RIASEC_PROFILES[sortedScores[0][0]].short_mn}`
                        : `Top Holland Code: ${sortedScores[0][0]}${sortedScores[1][0]} · ${RIASEC_PROFILES[sortedScores[0][0]].short_en}`}
                    </h2>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={onPrevStep}
                      className="rounded-xl border border-[#DCE4F2] px-3 py-1.5 text-[12.5px] font-bold text-[#334155] hover:border-[#2563EB]"
                    >
                      {isMn ? 'Засах' : 'Edit'}
                    </button>
                    <button
                      type="button"
                      onClick={onResetQuiz}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCE4F2] px-3 py-1.5 text-[12.5px] font-bold text-[#334155] hover:border-[#2563EB]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      {isMn ? 'Дахин өгөх' : 'Retake'}
                    </button>
                  </div>
                </div>

                <div className="mt-6 grid grid-cols-1 items-center gap-6 md:grid-cols-12">
                  <div className="md:col-span-5">
                    <RiasecRadarChart
                      scores={scores}
                      topKeys={[sortedScores[0][0], sortedScores[1][0]]}
                    />
                  </div>
                  <div className="space-y-3 md:col-span-7">
                    {sortedScores.map(([key, val], idx) => {
                      const profile = RIASEC_PROFILES[key];
                      const isTop = idx < 2;
                      return (
                        <div key={key} className="grid grid-cols-12 items-center gap-2 text-[12.5px]">
                          <span className="col-span-5 truncate font-bold text-[#111B33]">
                            <span className="font-mono text-[#2563EB]">{key}</span> ·{' '}
                            {(isMn ? profile.short_mn : profile.short_en).split(' · ')[0]}
                          </span>
                          <div className="col-span-5 h-2.5 overflow-hidden rounded-full bg-[#E6EDF8]">
                            <div
                              className={`h-full rounded-full ${isTop ? 'bg-[#2563EB]' : 'bg-[#94A3B8]'}`}
                              style={{ width: `${Math.round((val / 4) * 100)}%` }}
                            />
                          </div>
                          <span className="col-span-2 text-right font-mono font-bold text-[#5A6B86] tabular-nums">
                            {val}/4
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-8 grid grid-cols-1 gap-4 border-t border-[#EEF2FA] pt-6 md:grid-cols-2">
                  {[sortedScores[0], sortedScores[1]].map(([key, val], idx) => {
                    const p = RIASEC_PROFILES[key];
                    return (
                      <div key={key} className="rounded-xl border border-[#DCE4F2] bg-[#F7FAFF] p-4">
                        <div className="flex items-center justify-between text-[12px]">
                          <span className="font-bold text-[#2563EB]">
                            {idx === 0
                              ? isMn
                                ? 'Үндсэн чиглэл'
                                : 'Primary Fit'
                              : isMn
                              ? 'Хавсаргах чиглэл'
                              : 'Secondary Fit'}
                          </span>
                          <span className="font-mono font-bold text-[#5A6B86] tabular-nums">
                            {val} / 4
                          </span>
                        </div>
                        <h3 className="mt-1 text-[15px] font-bold text-[#111B33]">
                          {isMn ? p.code_mn : p.code_en}
                        </h3>
                        <p className="mt-2.5 text-[13px] text-[#334155]">
                          <strong className="font-semibold text-[#111B33]">
                            {isMn ? 'Мэргэжил: ' : 'Majors: '}
                          </strong>
                          {isMn ? p.majors_mn : p.majors_en}
                        </p>
                        <p className="mt-1.5 text-[12.5px] text-[#5A6B86]">
                          <strong className="font-semibold text-[#1E293B]">
                            {isMn ? 'ЭЕШ: ' : 'EYESH: '}
                          </strong>
                          {isMn ? p.eyesh_mn : p.eyesh_en}
                        </p>
                        <p className="mt-2 text-[12.5px] font-bold text-[#0CA678]">{p.unis}</p>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-6 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => onSelectTab('universities')}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2.5 text-[13.5px] font-bold text-white hover:bg-[#1D4ED8]"
                  >
                    {isMn ? 'Их сургуулиуд үзэх' : 'Browse Universities'}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectTab('majors')}
                    className="rounded-xl border border-[#DCE4F2] px-4 py-2.5 text-[13.5px] font-bold text-[#334155] hover:border-[#2563EB]"
                  >
                    {isMn ? 'Хөтөлбөрийн хүснэгт' : 'Programs & Salaries'}
                  </button>
                </div>
              </div>
            )
          ) : (
            <div className="rounded-2xl border border-[#DFE6F2] bg-white p-6 shadow-[0_2px_12px_-4px_rgba(17,27,51,0.06)] sm:p-8">
              <div>
                <h2 className="text-[14px] font-bold text-[#111B33]">
                  {isMn ? '01. Сонирхох чиглэлээ сонгоно уу (RIASEC)' : '01. Select Your Interest Domain (RIASEC)'}
                </h2>
                <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                  {RIASEC_KEYS.map((key) => {
                    const p = RIASEC_PROFILES[key];
                    const active = key === manualDomain;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => onSelectManualDomain(key)}
                        className={`rounded-xl border p-3.5 text-left transition-all ${
                          active
                            ? 'border-[#2563EB] bg-[#2563EB] text-white shadow-sm shadow-blue-600/20'
                            : 'border-[#DCE4F2] bg-[#F7FAFF] text-[#111B33] hover:border-[#2563EB] hover:bg-white'
                        }`}
                      >
                        <div className={`font-mono text-[12px] font-bold ${active ? 'text-[#FFD43B]' : 'text-[#2563EB]'}`}>
                          {key}
                        </div>
                        <div className="mt-1 text-[13px] font-bold leading-snug">
                          {isMn ? p.short_mn : p.short_en}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-7 border-t border-[#EEF2FA] pt-6">
                <h2 className="text-[14px] font-bold text-[#111B33]">
                  {isMn ? '02. Тодорхой мэргэжил нэмж харах (сонголттой)' : '02. Inspect a Specific Major (Optional)'}
                </h2>
                <div className="mt-3 flex flex-wrap gap-2">
                  {MAJORS.map((m) => {
                    const active = m.id === manualMajor;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => onSelectManualMajor(m.id)}
                        className={`rounded-xl border px-3 py-1.5 text-[12.5px] font-bold transition-colors ${
                          active
                            ? 'border-[#2563EB] bg-[#EFF6FF] text-[#2563EB]'
                            : 'border-[#DCE4F2] bg-white text-[#334155] hover:border-[#2563EB]'
                        }`}
                      >
                        {isMn ? m.name_mn : m.name_en}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-7 rounded-xl border border-[#DCE4F2] bg-[#F7FAFF] p-5">
                <h3 className="font-serif text-[18px] font-bold text-[#111B33]">
                  {isMn ? selectedProfile.code_mn : selectedProfile.code_en}
                </h3>
                <dl className="mt-3 space-y-2 text-[13.5px]">
                  <div>
                    <dt className="inline font-bold text-[#111B33]">
                      {isMn ? 'Тохирох мэргэжил: ' : 'Recommended Majors: '}
                    </dt>
                    <dd className="inline text-[#334155]">
                      {isMn ? selectedProfile.majors_mn : selectedProfile.majors_en}
                    </dd>
                  </div>
                  <div>
                    <dt className="inline font-bold text-[#111B33]">
                      {isMn ? 'ЭЕШ шаардлага: ' : 'EYESH Subjects: '}
                    </dt>
                    <dd className="inline text-[#334155]">
                      {isMn ? selectedProfile.eyesh_mn : selectedProfile.eyesh_en}
                    </dd>
                  </div>
                  <div>
                    <dt className="inline font-bold text-[#111B33]">
                      {isMn ? 'Гол сургуулиуд: ' : 'Key Universities: '}
                    </dt>
                    <dd className="inline font-bold text-[#0CA678]">{selectedProfile.unis}</dd>
                  </div>
                </dl>

                {selectedMajorObj && (
                  <div className="mt-4 border-t border-[#DCE4F2] pt-4 text-[13.5px]">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <strong className="font-bold text-[#111B33]">
                        {isMn ? selectedMajorObj.name_mn : selectedMajorObj.name_en}
                      </strong>
                      <span className="font-mono text-[13px] font-bold text-[#0CA678] tabular-nums">
                        {selectedMajorObj.sal}
                      </span>
                    </div>
                    <p className="mt-1 text-[#5A6B86]">
                      {isMn ? 'Суурь (70%): ' : 'Core (70%): '}
                      <strong className="text-[#111B33]">
                        {isMn ? selectedMajorObj.core_mn : selectedMajorObj.core_en}
                      </strong>{' '}
                      · {isMn ? 'Дагалдах (30%): ' : 'Secondary (30%): '}
                      <strong className="text-[#111B33]">
                        {isMn ? selectedMajorObj.sec_mn : selectedMajorObj.sec_en}
                      </strong>
                    </p>
                    <p className="mt-1 text-[12.5px] font-semibold text-[#334155]">
                      {isMn ? selectedMajorObj.unis_mn : selectedMajorObj.unis_en}
                    </p>
                  </div>
                )}

                <div className="mt-5 flex flex-wrap gap-3 border-t border-[#DCE4F2] pt-4">
                  <button
                    type="button"
                    onClick={() => onSelectTab('universities')}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2 text-[13px] font-bold text-white hover:bg-[#1D4ED8]"
                  >
                    {isMn ? 'Их сургуулиуд үзэх' : 'Browse Universities'}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectTab('majors')}
                    className="rounded-xl border border-[#DCE4F2] bg-white px-4 py-2 text-[13px] font-bold text-[#334155] hover:border-[#2563EB]"
                  >
                    {isMn ? 'Хөтөлбөрийн хүснэгт' : 'View Programs Table'}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Visual Sidebar: Bespoke Editorial Career Illustration + 6 RIASEC Domains */}
        <aside className="space-y-5 lg:col-span-4">
          <div className="overflow-hidden rounded-2xl border border-[#DFE6F2] bg-white shadow-[0_2px_12px_-4px_rgba(17,27,51,0.06)]">
            <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-[#EEF2FA] bg-[#F8FAFF]">
              <CareerCompassDoodle className="h-full w-full" />
            </div>
            <div className="p-5">
              <h2 className="font-serif text-[16.5px] font-bold text-[#111B33]">
                {isMn ? 'RIASEC 6 хэв шинж' : 'The 6 RIASEC Domains'}
              </h2>
              <p className="mt-1 text-[12.5px] text-[#5A6B86]">
                {isMn
                  ? 'Жон Холландын онолоор ажил мэргэжлийн сонирхлыг 6 үндсэн төрөлд ангилдаг.'
                  : "John Holland's validated career framework groups vocational interests into 6 domains."}
              </p>
              <ul className="mt-4 divide-y divide-[#EEF2FA] text-[13px]">
                {RIASEC_KEYS.map((key) => {
                  const p = RIASEC_PROFILES[key];
                  return (
                    <li key={key} className="flex items-baseline gap-2.5 py-2">
                      <span className="w-5 shrink-0 font-mono font-bold text-[#2563EB]">{key}</span>
                      <span className="font-medium text-[#334155]">{isMn ? p.short_mn : p.short_en}</span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
