import React, { useMemo, useState } from 'react';
import { MAJORS } from '../data/eduguideData';
import { Lang } from '../types';
import { MajorsRocketDoodle } from './Doodles';

interface MajorsViewProps {
  lang: Lang;
  highlightedMajorId: string | null;
}

export const MajorsView: React.FC<MajorsViewProps> = ({ lang, highlightedMajorId }) => {
  const isMn = lang === 'mn';
  const [subjectFilter, setSubjectFilter] = useState<'all' | 'math' | 'science' | 'social'>('all');

  const filteredMajors = useMemo(() => {
    if (subjectFilter === 'all') return MAJORS;
    return MAJORS.filter((m) => {
      const core = m.core_en.toLowerCase();
      if (subjectFilter === 'math') return core.includes('math');
      if (subjectFilter === 'science') return core.includes('chem') || core.includes('bio');
      return core.includes('social') || core.includes('subject');
    });
  }, [subjectFilter]);

  return (
    <div className="animate-panel space-y-6">
      <section className="overflow-hidden rounded-3xl border border-[#DFE6F2] bg-white shadow-[0_6px_24px_-10px_rgba(37,99,235,0.12)]">
        <div className="grid grid-cols-1 items-stretch md:grid-cols-12">
          <div className="flex flex-col justify-between p-6 sm:p-7 md:col-span-7">
            <div>
              <p className="text-[12px] font-bold text-[#F9603E]">
                {isMn
                  ? 'ЭЕШ шаардлага ба жишиг эхлэх цалин'
                  : 'EYESH Subject Requirements & Estimated Starting Salaries'}
              </p>
              <h1 className="mt-1.5 font-serif text-[26px] font-extrabold text-[#111B33] sm:text-[32px]">
                {isMn ? 'Эрэлттэй мэргэжлийн хөтөлбөрүүд' : 'In-Demand Academic Programs'}
              </h1>
              <p className="mt-2 text-[14px] leading-relaxed text-[#5A6B86]">
                {isMn
                  ? 'Монголын хөдөлмөрийн зах зээлд эрэлттэй мэргэжлүүдийн ЭЕШ-ын суурь, дагалдах хичээл ба цалинг харьцуулна уу.'
                  : 'Compare required core and secondary EYESH subjects, top universities, and starting salaries.'}
              </p>
            </div>

            <div className="mt-5">
              <div className="inline-flex flex-wrap rounded-xl border border-[#DCE4F2] bg-[#EEF3FB] p-1">
                {[
                  { id: 'all' as const, label: isMn ? 'Бүгд' : 'All' },
                  { id: 'math' as const, label: isMn ? 'Математик' : 'Math Core' },
                  { id: 'science' as const, label: isMn ? 'Хими / Биологи' : 'Chem / Bio' },
                  { id: 'social' as const, label: isMn ? 'Нийгэм / Багш' : 'Social / Edu' },
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setSubjectFilter(f.id)}
                    className={`rounded-lg px-3 py-1.5 text-[12.5px] font-bold transition-colors whitespace-nowrap ${
                      subjectFilter === f.id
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

          <div className="flex min-h-[180px] items-center justify-center overflow-hidden border-t border-[#E7EDF7] bg-[#F8FAFF] p-2 md:col-span-5 md:border-l md:border-t-0">
            <MajorsRocketDoodle className="h-full max-h-[200px] w-full" />
          </div>
        </div>
      </section>

      {/* High-Density Data Table */}
      <div className="overflow-hidden rounded-2xl border border-[#DFE6F2] bg-white shadow-[0_2px_12px_-4px_rgba(17,27,51,0.06)]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] border-collapse text-left text-[13.5px]">
            <thead>
              <tr className="border-b border-[#E7EDF7] bg-[#FAFBFD] text-[12px] font-bold text-[#5A6B86]">
                <th className="px-5 py-3.5">{isMn ? 'Хөтөлбөр' : 'Program'}</th>
                <th className="px-5 py-3.5">{isMn ? 'Суурь (70%)' : 'Core (70%)'}</th>
                <th className="px-5 py-3.5">{isMn ? 'Дагалдах (30%)' : 'Secondary (30%)'}</th>
                <th className="px-5 py-3.5">{isMn ? 'Гол сургуулиуд' : 'Key Universities'}</th>
                <th className="px-5 py-3.5 text-right">{isMn ? 'Жишиг эхлэх цалин' : 'Est. Starting Salary'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF2FA]">
              {filteredMajors.map((m) => {
                const isHighlighted = highlightedMajorId === m.id;
                return (
                  <tr
                    key={m.id}
                    id={`major-${m.id}`}
                    className={`transition-colors ${
                      isHighlighted ? 'bg-[#EFF6FF]' : 'hover:bg-[#FAFBFD]'
                    }`}
                  >
                    <td className="px-5 py-4 font-bold text-[#111B33]">
                      {isMn ? m.name_mn : m.name_en}
                    </td>
                    <td className="px-5 py-4 font-semibold text-[#2563EB]">
                      {isMn ? m.core_mn : m.core_en}
                    </td>
                    <td className="px-5 py-4 text-[#5A6B86]">{isMn ? m.sec_mn : m.sec_en}</td>
                    <td className="px-5 py-4 text-[#5A6B86]">{isMn ? m.unis_mn : m.unis_en}</td>
                    <td className="px-5 py-4 text-right font-mono font-bold text-[#0CA678] tabular-nums whitespace-nowrap">
                      {m.sal}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
