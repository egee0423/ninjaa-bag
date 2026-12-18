import React from 'react';
import { ArrowRight, CheckCircle2, Circle } from 'lucide-react';
import { MAJORS, RIASEC_QUESTIONS, UNIVERSITIES } from '../data/eduguideData';
import { EyeshState, GpaSummary, Lang, MainTab, RiasecKey } from '../types';
import { computeRiasecScores } from '../utils/calculations';

import {
  CampusBuildingDoodle,
  CampusFriendsDoodle,
  CareerCompassDoodle,
  EyeshTrophyDoodle,
  GlobalScholarshipDoodle,
  HandUnderlineDoodle,
  StudyDeskDoodle,
} from './Doodles';

const renderStepDoodle = (index: string) => {
  const cls = 'h-full w-full transition-transform duration-300 group-hover:scale-[1.03]';
  switch (index) {
    case '01':
      return <CareerCompassDoodle className={cls} />;
    case '02':
      return <EyeshTrophyDoodle className={cls} />;
    case '03':
      return <CampusBuildingDoodle className={cls} />;
    default:
      return <GlobalScholarshipDoodle className={cls} />;
  }
};

interface GetStartedViewProps {
  lang: Lang;
  eyesh: EyeshState;
  gpaSummary: GpaSummary;
  riasecAnswers: (number | null)[];
  careerMode: 'test' | 'manual';
  manualDomain: RiasecKey;
  manualMajor: string;
  compareIds: string[];
  docChecks: Record<string, number[]>;
  onSelectTab: (tab: MainTab) => void;
}

export const GetStartedView: React.FC<GetStartedViewProps> = ({
  lang,
  eyesh,
  gpaSummary,
  riasecAnswers,
  careerMode,
  manualDomain,
  manualMajor,
  compareIds,
  docChecks,
  onSelectTab,
}) => {
  const isMn = lang === 'mn';
  const totalQ = RIASEC_QUESTIONS.length;
  const answeredCount = riasecAnswers.filter((v) => typeof v === 'number').length;
  const quizDone = answeredCount === totalQ;

  let careerStatusText = isMn ? 'Эхлээгүй' : 'Not started';
  if (careerMode === 'manual') {
    const mObj = MAJORS.find((m) => m.id === manualMajor);
    careerStatusText = mObj
      ? isMn
        ? mObj.name_mn
        : mObj.name_en
      : isMn
      ? `Сонгосон: ${manualDomain}`
      : `Selected: ${manualDomain}`;
  } else if (quizDone) {
    const scores = computeRiasecScores(riasecAnswers);
    const sorted = Object.entries(scores).sort((a, b) => b[1] - a[1]);
    careerStatusText = `${sorted[0][0]}${sorted[1][0]}`;
  } else if (answeredCount > 0) {
    careerStatusText = `${answeredCount} / ${totalQ}`;
  }

  const eligibleCount =
    eyesh.valid && eyesh.weighted !== null
      ? UNIVERSITIES.filter((u) => eyesh.weighted! >= u.threshold).length
      : 0;

  const checkedDocsTotal = Object.values(docChecks).reduce(
    (sum, arr) => sum + (Array.isArray(arr) ? arr.length : 0),
    0
  );

  const steps: {
    index: string;
    done: boolean;
    meta: string;
    title: string;
    desc: string;
    cta: string;
    tab: MainTab;
    imgAlt: string;
    accentColor: string;
  }[] = [
    {
      index: '01',
      done: quizDone || careerMode === 'manual',
      meta:
        careerMode === 'manual'
          ? isMn
            ? `Сонгосон (${manualDomain})`
            : `Selected (${manualDomain})`
          : quizDone
          ? isMn
            ? `Дууссан · ${careerStatusText}`
            : `Done · ${careerStatusText}`
          : `${answeredCount}/${totalQ}`,
      title: isMn ? 'Мэргэжлээ олж нээх' : 'Discover Your Career Fit',
      desc: isMn
        ? '12 асуулттай Holland RIASEC сорил өгөх эсвэл сонирхсон чиглэлээ шууд сонгоорой.'
        : 'Take the 12-item Holland RIASEC quiz or pick your favorite field directly.',
      cta: isMn ? 'Сорил эхлүүлэх' : 'Start Career Fit',
      tab: 'quiz',
      imgAlt: isMn ? 'Мэргэжлийн луужин зураглал' : 'Career discovery compass illustration',
      accentColor: 'text-[#2563EB]',
    },
    {
      index: '02',
      done: eyesh.valid,
      meta: eyesh.valid && eyesh.weighted !== null ? `${eyesh.weighted} / 800` : isMn ? 'Оруулаагүй' : 'Pending',
      title: isMn ? 'ЭЕШ оноогоо бодох' : 'Calculate Weighted EYESH',
      desc: isMn
        ? 'Суурь (70%) болон дагалдах (30%) оноогоо оруулж тэнцэх сургуулиудаа шууд хараарай.'
        : 'Enter Core (70%) and Secondary (30%) scores to see every matching school.',
      cta: isMn ? 'Оноо тооцоолох' : 'Calculate Score',
      tab: 'home',
      imgAlt: isMn ? 'ЭЕШ амжилтын зураглал' : 'Student celebrating exam score illustration',
      accentColor: 'text-[#F9603E]',
    },
    {
      index: '03',
      done: compareIds.length > 0,
      meta: isMn
        ? `Тэнцэх: ${eligibleCount} · Сонгосон: ${compareIds.length}`
        : `Eligible: ${eligibleCount} · Added: ${compareIds.length}`,
      title: isMn ? 'Сургуулиа харьцуулах' : 'Compare Dream Campuses',
      desc: isMn
        ? 'МУИС, ШУТИС, СЭЗИС, АШУҮИС болон гадаадын 15 сургуулийг босго, төлбөрөөр шүүх.'
        : 'Filter 15 Mongolian & global universities by cutoff and compare up to 3.',
      cta: isMn ? 'Сургуулиуд үзэх' : 'Browse Campuses',
      tab: 'universities',
      imgAlt: isMn ? 'Их сургуулийн кампусын амьдрал' : 'Vibrant university campus illustration',
      accentColor: 'text-[#0CA678]',
    },
    {
      index: '04',
      done: checkedDocsTotal > 0,
      meta: isMn ? `${checkedDocsTotal} материал бэлэн` : `${checkedDocsTotal} docs ready`,
      title: isMn ? '100% тэтгэлэгт бэлдэх' : 'Win 100% Scholarships',
      desc: isMn
        ? 'Илгээлт-2100, MEXT, GKS, Унгар, Оюу Толгойн 8 тэтгэлгийн цаглабар ба чек-лист.'
        : 'Step-by-step timelines and document checklists for 8 full scholarships.',
      cta: isMn ? 'Заавар нээх' : 'Open Guides',
      tab: 'guides',
      imgAlt: isMn ? 'Олон улсын тэтгэлэг ба аяллын зураглал' : 'Global scholarship travel illustration',
      accentColor: 'text-[#D97706]',
    },
  ];

  const completedSteps = steps.filter((s) => s.done).length;

  const goals: { title: string; sub: string; tab: MainTab }[] = [
    {
      title: isMn ? 'Ямар мэргэжил сонгохоо шийдээгүй' : 'Still deciding on a major',
      sub: isMn ? 'RIASEC сорил өгч өөрт тохирох чиглэлээ олох' : 'Take the RIASEC test to discover best-fit majors',
      tab: 'quiz',
    },
    {
      title: isMn ? '100% тэтгэлэгт өргөдөл гаргах' : 'Applying for 100% scholarships',
      sub: isMn ? 'Илгээлт-2100, MEXT, GKS, Унгарын бэлтгэл' : 'Ilgeelt-2100, MEXT, GKS & Hungary checklists',
      tab: 'guides',
    },
    {
      title: isMn ? 'Эрэлттэй мэргэжил ба цалин харах' : 'Compare majors & starting salaries',
      sub: isMn ? 'ЭЕШ шаардлага ба зах зээлийн цалингийн хүснэгт' : 'Required EYESH subjects & salary ranges',
      tab: 'majors',
    },
    {
      title: isMn ? 'Голч дүн (GPA) бодох' : 'Calculate GPA & 100% score',
      sub: isMn ? '4.0 голч болон тэтгэлгийн босго шалгах' : 'Compute 4.0 GPA & check scholarship cutoffs',
      tab: 'gpa',
    },
    {
      title: isMn ? 'IELTS / SAT оноо ЭЕШ-д дүйцүүлэх' : 'Convert IELTS / SAT to EYESH',
      sub: isMn ? 'БҮТ-ийн дүйцүүлэлтийн хүснэгт ба 5 алхам' : 'EEC score equivalency table & submission steps',
      tab: 'equivalency',
    },
    {
      title: isMn ? 'Тэнцэх их сургуулиудаа шүүх' : 'Filter eligible universities',
      sub: isMn ? '15 их сургуулийн босго оноо ба албан портал' : 'Cutoffs, tuition, and official portals for 15 schools',
      tab: 'universities',
    },
  ];

  return (
    <div className="animate-panel space-y-10">
      {/* Rich Illustrated Youth Hero Showcase */}
      <section className="overflow-hidden rounded-3xl border border-[#DFE6F2] bg-white shadow-[0_10px_34px_-12px_rgba(37,99,235,0.16)]">
        <div className="grid grid-cols-1 items-stretch lg:grid-cols-12">
          {/* Left: High-Energy Editorial Copy & Primary CTAs */}
          <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-6 lg:p-9">
            <div>
              <p className="text-[12.5px] font-bold text-[#F9603E]">
                {isMn
                  ? '2026–2027 · Монгол залуусын элсэлт ба тэтгэлгийн хөтөч'
                  : '2026–2027 · Mongolia Youth Admissions & Scholarship Hub'}
              </p>
              <h1 className="mt-3 font-serif text-[30px] font-extrabold leading-[1.15] tracking-tight text-[#111B33] sm:text-[38px]">
                {isMn
                  ? 'Ирээдүйн сургууль, мэргэжил ба тэтгэлгээ итгэлтэйгээр сонгоорой'
                  : 'Chart your dream university, major & scholarship with confidence'}
              </h1>
              <HandUnderlineDoodle className="mt-2 h-3.5 w-48 sm:w-56" />
              <p className="mt-4 text-[15px] leading-relaxed text-[#475569]">
                {isMn
                  ? 'МУИС, ШУТИС, АШУҮИС, СЭЗИС болон гадаадын 15 их сургуулийн жишиг босго, 8 төрлийн 100% тэтгэлэг, RIASEC мэргэжлийн сорил бүгд нэг дор.'
                  : 'Explore 15 Mongolian & global campuses, 8 full scholarships, interactive RIASEC career matching, GPA & IELTS/SAT converters in one place.'}
              </p>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onSelectTab('quiz')}
                className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-5 py-3 text-[14px] font-bold text-white shadow-md shadow-blue-600/20 transition-all hover:-translate-y-0.5 hover:bg-[#1D4ED8] whitespace-nowrap"
              >
                {isMn ? 'Мэргэжлийн сорил эхлүүлэх' : 'Start Career Fit Test'}
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onSelectTab('home')}
                className="inline-flex items-center gap-2 rounded-xl border border-[#D4DFF2] bg-[#F7FAFF] px-5 py-3 text-[14px] font-bold text-[#111B33] transition-colors hover:border-[#2563EB] hover:text-[#2563EB] whitespace-nowrap"
              >
                {isMn ? 'ЭЕШ оноо бодох' : 'Calculate EYESH'}
              </button>
            </div>
          </div>

          {/* Right: Hand-Drawn Campus Friends Doodle Scene */}
          <div className="flex flex-col justify-between border-t border-[#E7EDF7] bg-[#F8FAFF] lg:col-span-6 lg:border-l lg:border-t-0">
            <div className="flex flex-1 items-center justify-center p-4 sm:p-6">
              <CampusFriendsDoodle className="h-auto max-h-[320px] w-full" />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E7EDF7] bg-white/80 px-5 py-3 text-[12.5px] font-semibold text-[#475569]">
              <span>{isMn ? '15 их сургууль · 8 тэтгэлэг · RIASEC сорил' : '15 Universities · 8 Scholarships · RIASEC'}</span>
              <span className="font-mono font-bold text-[#2563EB] tabular-nums">
                {completedSteps}/{steps.length} {isMn ? 'алхам бэлэн' : 'steps done'}
              </span>
            </div>
          </div>
        </div>

        {/* Full-Width Live Progress Ribbon */}
        <div className="grid grid-cols-2 divide-y divide-[#E7EDF7] border-t border-[#E7EDF7] bg-[#FAFBFD] sm:grid-cols-4 sm:divide-x sm:divide-y-0">
          <div className="px-5 py-3.5">
            <div className="text-[11.5px] font-semibold text-[#64748B]">
              {isMn ? 'Мэргэжлийн чиглэл' : 'Career Profile'}
            </div>
            <div className="mt-0.5 truncate text-[14px] font-bold text-[#111B33]">{careerStatusText}</div>
          </div>
          <div className="px-5 py-3.5">
            <div className="text-[11.5px] font-semibold text-[#64748B]">
              {isMn ? 'Жигнэсэн ЭЕШ' : 'Weighted EYESH'}
            </div>
            <div className="mt-0.5 font-mono text-[14.5px] font-bold text-[#2563EB] tabular-nums">
              {eyesh.valid && eyesh.weighted !== null ? `${eyesh.weighted} / 800` : '—'}
            </div>
          </div>
          <div className="px-5 py-3.5">
            <div className="text-[11.5px] font-semibold text-[#64748B]">
              {isMn ? 'Тэнцэх сургууль' : 'Eligible Campuses'}
            </div>
            <div className="mt-0.5 font-mono text-[14.5px] font-bold text-[#0CA678] tabular-nums">
              {eligibleCount} / {UNIVERSITIES.length}
            </div>
          </div>
          <div className="px-5 py-3.5">
            <div className="text-[11.5px] font-semibold text-[#64748B]">
              {isMn ? 'Голч (GPA) · Материал' : 'GPA · Docs Ready'}
            </div>
            <div className="mt-0.5 font-mono text-[14px] font-bold text-[#111B33] tabular-nums">
              {gpaSummary.effectiveGpa !== null ? gpaSummary.effectiveGpa.toFixed(2) : '—'} · {checkedDocsTotal}
            </div>
          </div>
        </div>
      </section>

      {/* 4-Step Illustrated Visual Roadmap */}
      <section>
        <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <p className="text-[12px] font-bold text-[#2563EB]">
              {isMn ? 'Өөрийн хурдаар алхам алхмаар' : 'Interactive Visual Roadmap'}
            </p>
            <h2 className="mt-0.5 font-serif text-[23px] font-extrabold text-[#111B33]">
              {isMn ? 'Элсэлтийн 4 үндсэн алхам' : '4 Steps to Your Ideal Admission'}
            </h2>
          </div>
          <span className="text-[12.5px] font-medium text-[#64748B]">
            {isMn ? 'Явц автоматаар хадгалагдана' : 'Progress saves automatically'}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {steps.map((step) => (
            <div
              key={step.index}
              className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-[#DFE6F2] bg-white shadow-[0_2px_12px_-4px_rgba(17,27,51,0.06)] transition-all duration-200 hover:-translate-y-1 hover:border-[#2563EB]/50 hover:shadow-lg"
            >
              <div>
                {/* Hand-Drawn Doodle Card Artwork */}
                <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-[#EEF2FA] bg-[#F8FAFF]">
                  {renderStepDoodle(step.index)}
                </div>

                <div className="p-5 pb-3">
                  <div className="flex items-center justify-between text-[12px]">
                    <span className={`font-mono font-bold ${step.accentColor}`}>{step.index}.</span>
                    <span
                      className={`inline-flex items-center gap-1 font-semibold ${
                        step.done ? 'text-[#0CA678]' : 'text-[#7B8CA6]'
                      }`}
                    >
                      {step.done ? (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      ) : (
                        <Circle className="h-3.5 w-3.5" />
                      )}
                      <span className="max-w-[135px] truncate">{step.meta}</span>
                    </span>
                  </div>

                  <h3 className="mt-2.5 text-[15.5px] font-bold text-[#111B33]">{step.title}</h3>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-[#5A6B86]">{step.desc}</p>
                </div>
              </div>

              <div className="p-5 pt-2">
                <button
                  type="button"
                  onClick={() => onSelectTab(step.tab)}
                  className="inline-flex w-full items-center justify-between rounded-xl border border-[#DCE4F2] bg-[#F7FAFF] px-3.5 py-2.5 text-[13px] font-bold text-[#111B33] transition-colors group-hover:border-[#2563EB] group-hover:bg-[#2563EB] group-hover:text-white"
                >
                  <span>{step.cta}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Study Toolkit Visual Spotlight + Quick Goal Paths */}
      <section className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
        <div className="overflow-hidden rounded-2xl border border-[#DFE6F2] bg-white shadow-[0_2px_12px_-4px_rgba(17,27,51,0.06)] lg:col-span-4 flex flex-col justify-between">
          <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-[#EEF2FA] bg-[#F6F9FE]">
            <StudyDeskDoodle className="h-full w-full" />
          </div>
          <div className="p-5">
            <p className="text-[11.5px] font-bold text-[#0CA678]">
              {isMn ? 'GPA · IELTS · SAT хөрвүүлэгч' : 'GPA · IELTS · SAT Toolkit'}
            </p>
            <h2 className="mt-1 font-serif text-[18px] font-bold text-[#111B33]">
              {isMn ? 'Олон улсын оноогоо ЭЕШ-д дүйцүүлэх үү?' : 'Converting IELTS or SAT scores?'}
            </h2>
            <p className="mt-1.5 text-[13px] leading-relaxed text-[#5A6B86]">
              {isMn
                ? '4.0 голч болон IELTS/SAT оноогоо БҮТ-ийн жишгээр хэдэн оноонд дүйцэхийг хормын дотор шалгаарай.'
                : 'Convert your 4.0 GPA or check how your IELTS and SAT scores translate to official EYESH points.'}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onSelectTab('equivalency')}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#2563EB] px-3.5 py-2 text-[12.5px] font-bold text-white hover:bg-[#1D4ED8]"
              >
                {isMn ? 'IELTS / SAT шалгах' : 'Check IELTS / SAT'}
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onSelectTab('gpa')}
                className="rounded-xl border border-[#DCE4F2] px-3.5 py-2 text-[12.5px] font-bold text-[#334155] hover:border-[#2563EB] hover:text-[#2563EB]"
              >
                {isMn ? 'GPA бодох' : 'GPA Calc'}
              </button>
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-between lg:col-span-8">
          <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-serif text-[21px] font-extrabold text-[#111B33]">
              {isMn ? 'Зорилгоороо шууд шилжих' : 'Jump Straight to Your Goal'}
            </h2>
            <span className="text-[12.5px] font-medium text-[#64748B]">
              {isMn ? 'Хэрэгтэй хэсгээ сонгоно уу' : 'Pick what you need right now'}
            </span>
          </div>

          <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-2">
            {goals.map((g) => (
              <button
                key={g.tab + g.title}
                type="button"
                onClick={() => onSelectTab(g.tab)}
                className="group flex items-start justify-between gap-3 rounded-2xl border border-[#DFE6F2] bg-white p-4 text-left shadow-[0_2px_10px_-4px_rgba(17,27,51,0.05)] transition-all hover:-translate-y-0.5 hover:border-[#2563EB]"
              >
                <div>
                  <div className="text-[14.5px] font-bold text-[#111B33] group-hover:text-[#2563EB]">
                    {g.title}
                  </div>
                  <div className="mt-1 text-[12.5px] leading-snug text-[#5A6B86]">{g.sub}</div>
                </div>
                <ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-[#94A3B8] transition-transform group-hover:translate-x-0.5 group-hover:text-[#2563EB]" />
              </button>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
