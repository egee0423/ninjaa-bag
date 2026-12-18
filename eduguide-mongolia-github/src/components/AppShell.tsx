import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  BookOpen,
  Building2,
  Calculator,
  Compass,
  Globe,
  GraduationCap,
  Menu,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { MAJORS, SCHOLARSHIP_GUIDES, UNIVERSITIES } from '../data/eduguideData';
import { EyeshState, GpaSummary, Lang, MainTab } from '../types';

interface AppShellProps {
  lang: Lang;
  onSetLang: (lang: Lang) => void;
  activeTab: MainTab;
  onSelectTab: (tab: MainTab) => void;
  eyesh: EyeshState;
  gpaSummary: GpaSummary;
  onJumpToUni: (id: string) => void;
  onJumpToMajor: (id: string) => void;
  onJumpToGuide: (id: string) => void;
  toastMessage: string | null;
  onDismissToast: () => void;
  children: React.ReactNode;
}

interface NavItem {
  id: MainTab;
  mn: string;
  en: string;
  icon: React.ComponentType<{ className?: string }>;
  count?: string;
}

export const AppShell: React.FC<AppShellProps> = ({
  lang,
  onSetLang,
  activeTab,
  onSelectTab,
  eyesh,
  gpaSummary,
  onJumpToUni,
  onJumpToMajor,
  onJumpToGuide,
  toastMessage,
  onDismissToast,
  children,
}) => {
  const isMn = lang === 'mn';
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const searchWrapRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const eligibleCount = useMemo(() => {
    if (!eyesh.valid || eyesh.weighted === null) return 0;
    return UNIVERSITIES.filter((u) => eyesh.weighted! >= u.threshold).length;
  }, [eyesh]);

  const navGroups: { labelMn: string; labelEn: string; items: NavItem[] }[] = [
    {
      labelMn: 'Ерөнхий',
      labelEn: 'Overview',
      items: [
        { id: 'start', mn: 'Эхлэх заавар', en: 'Get Started', icon: Compass },
        { id: 'home', mn: 'ЭЕШ тооцоолуур', en: 'EYESH Calculator', icon: SlidersHorizontal },
        { id: 'quiz', mn: 'Мэргэжил сонгох', en: 'Career Fit', icon: GraduationCap },
      ],
    },
    {
      labelMn: 'Лавлагаа',
      labelEn: 'Explore',
      items: [
        {
          id: 'universities',
          mn: 'Их сургуулиуд',
          en: 'Universities',
          icon: Building2,
          count: String(UNIVERSITIES.length),
        },
        {
          id: 'majors',
          mn: 'Хөтөлбөр ба цалин',
          en: 'Programs & Salaries',
          icon: BookOpen,
          count: String(MAJORS.length),
        },
        {
          id: 'guides',
          mn: 'Тэтгэлгийн заавар',
          en: 'Scholarships',
          icon: Award,
          count: String(SCHOLARSHIP_GUIDES.length),
        },
      ],
    },
    {
      labelMn: 'Хэрэгсэл',
      labelEn: 'Tools',
      items: [
        { id: 'gpa', mn: 'Голч дүн (GPA)', en: 'GPA Calculator', icon: Calculator },
        { id: 'equivalency', mn: 'IELTS / SAT → ЭЕШ', en: 'IELTS / SAT → EYESH', icon: Globe },
      ],
    },
  ];

  const searchHits = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];

    const results: {
      id: string;
      categoryLabel: string;
      title: string;
      subtitle: string;
      onSelect: () => void;
    }[] = [];

    UNIVERSITIES.forEach((u) => {
      const hay =
        `${u.name_mn} ${u.name_en} ${u.prog_mn} ${u.prog_en} ${u.short_mn} ${u.short_en} ${u.loc_mn} ${u.loc_en} ${u.type_mn} ${u.type_en}`.toLowerCase();
      if (hay.includes(q)) {
        results.push({
          id: `uni-${u.id}`,
          categoryLabel: isMn ? 'Их сургууль' : 'University',
          title: isMn ? u.name_mn : u.name_en,
          subtitle: `${isMn ? u.loc_mn : u.loc_en} · ${u.threshold}+`,
          onSelect: () => onJumpToUni(u.id),
        });
      }
    });

    MAJORS.forEach((m) => {
      const hay =
        `${m.name_mn} ${m.name_en} ${m.core_mn} ${m.core_en} ${m.sec_mn} ${m.sec_en} ${m.unis_mn} ${m.unis_en}`.toLowerCase();
      if (hay.includes(q)) {
        results.push({
          id: `maj-${m.id}`,
          categoryLabel: isMn ? 'Хөтөлбөр' : 'Program',
          title: isMn ? m.name_mn : m.name_en,
          subtitle: `${isMn ? m.unis_mn : m.unis_en} · ${m.sal}`,
          onSelect: () => onJumpToMajor(m.id),
        });
      }
    });

    SCHOLARSHIP_GUIDES.forEach((g) => {
      const stepsText = [...g.steps_mn, ...g.steps_en].map((s) => `${s.time} ${s.t} ${s.d}`).join(' ');
      const docsText = [...g.docs_mn, ...g.docs_en].join(' ');
      const summaryText = Object.values(g.summary).join(' ');
      const hay =
        `${g.id} ${g.tab_mn} ${g.tab_en} ${g.title_mn} ${g.title_en} ${summaryText} ${stepsText} ${docsText}`.toLowerCase();
      if (hay.includes(q)) {
        results.push({
          id: `guide-${g.id}`,
          categoryLabel: isMn ? 'Тэтгэлэг' : 'Scholarship',
          title: isMn ? g.title_mn : g.title_en,
          subtitle: isMn ? g.badge_mn : g.badge_en,
          onSelect: () => onJumpToGuide(g.id),
        });
      }
    });

    if (
      'gpa голч дүн кредит grade credit 4.0 converter хөрвүүлэгч'.includes(q) ||
      q.includes('gpa') ||
      q.includes('голч')
    ) {
      results.push({
        id: 'tool-gpa',
        categoryLabel: isMn ? 'Хэрэгсэл' : 'Tool',
        title: isMn ? 'Голч дүн (GPA) тооцоолуур' : 'GPA & Grade Calculator',
        subtitle: isMn ? '4.0 шкала ба 100% хөрвүүлэгч' : '4.0 scale & percentage converter',
        onSelect: () => onSelectTab('gpa'),
      });
    }

    if (
      'ielts sat eec бүт дүйцүүлэх equivalency convert эеш'.includes(q) ||
      q.includes('ielts') ||
      q.includes('sat') ||
      q.includes('дүйц')
    ) {
      results.push({
        id: 'tool-eq',
        categoryLabel: isMn ? 'Хэрэгсэл' : 'Tool',
        title: isMn ? 'IELTS & SAT → ЭЕШ дүйцүүлэх' : 'IELTS & SAT → EYESH Equivalency',
        subtitle: isMn ? 'БҮТ-ийн дүйцүүлэлтийн хүснэгт ба заавар' : 'EEC conversion table & 5-step guide',
        onSelect: () => onSelectTab('equivalency'),
      });
    }

    return results.slice(0, 8);
  }, [searchQuery, isMn, onJumpToUni, onJumpToMajor, onJumpToGuide, onSelectTab]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        (e.key === '/' || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k')) &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA'
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key === 'Escape') {
        setSearchFocused(false);
        setDrawerOpen(false);
        searchInputRef.current?.blur();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    const onPointerDown = (e: MouseEvent) => {
      if (searchWrapRef.current && !searchWrapRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    return () => document.removeEventListener('mousedown', onPointerDown);
  }, []);

  const renderSidebarBody = (onNavigate?: () => void) => (
    <div className="flex h-full flex-col justify-between bg-white">
      <div>
        {/* Energetic Youth Brand Mark */}
        <div className="flex h-16 items-center justify-between border-b border-[#E3EAF5] px-5">
          <button
            type="button"
            onClick={() => {
              onSelectTab('start');
              onNavigate?.();
            }}
            className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0"
          >
            <svg
              className="h-8 w-8 shrink-0"
              viewBox="0 0 64 64"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <rect width="64" height="64" rx="16" fill="#2563EB" />
              <path d="M16 26.5L32 18.5L48 26.5L32 34.5L16 26.5Z" fill="#FFD43B" />
              <path
                d="M22 31.5V40.5C22 40.5 26.5 44.5 32 44.5C37.5 44.5 42 40.5 42 40.5V31.5"
                stroke="#FFFFFF"
                strokeWidth="3.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="48" cy="36" r="3" fill="#FF6B4A" />
            </svg>
            <span className="font-serif text-[17px] font-bold tracking-tight text-[#111B33]">
              EduGuide
            </span>
          </button>

          {onNavigate && (
            <button
              type="button"
              onClick={onNavigate}
              className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#F2F6FC] hover:text-[#111B33] lg:hidden"
              aria-label={isMn ? 'Цэс хаах' : 'Close menu'}
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Grouped Navigation Links */}
        <nav className="space-y-5 px-3 py-5" aria-label="Primary sidebar navigation">
          {navGroups.map((group) => (
            <div key={group.labelEn}>
              <div className="px-3 pb-1.5 text-[11px] font-bold tracking-wide text-[#8A99B2]">
                {isMn ? group.labelMn : group.labelEn}
              </div>
              <ul className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = activeTab === item.id;
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => {
                          onSelectTab(item.id);
                          onNavigate?.();
                        }}
                        className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-[13.5px] font-semibold transition-all whitespace-nowrap ${
                          active
                            ? 'bg-[#2563EB] text-white shadow-sm shadow-blue-600/20'
                            : 'text-[#334155] hover:bg-[#F1F5FD] hover:text-[#111B33]'
                        }`}
                      >
                        <span className="flex items-center gap-2.5 truncate">
                          <Icon
                            className={`h-4 w-4 shrink-0 ${
                              active ? 'text-white' : 'text-[#64748B]'
                            }`}
                          />
                          <span className="truncate">{isMn ? item.mn : item.en}</span>
                        </span>
                        {item.count && (
                          <span
                            className={`font-mono text-[11.5px] tabular-nums ${
                              active ? 'text-blue-100' : 'text-[#8A99B2]'
                            }`}
                          >
                            {item.count}
                          </span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>
      </div>

      {/* Live Student Snapshot Pinned at Sidebar Bottom */}
      <div className="m-3 rounded-2xl border border-[#DCE5F5] bg-[#F7FAFF] p-4">
        <div className="text-[11px] font-bold text-[#2563EB]">
          {isMn ? 'Миний үзүүлэлт' : 'My Live Stats'}
        </div>
        <dl className="mt-2.5 space-y-2 text-[12.5px]">
          <div className="flex items-center justify-between">
            <dt className="text-[#5A6B86]">{isMn ? 'Жигнэсэн ЭЕШ' : 'Weighted EYESH'}</dt>
            <dd className="font-mono font-bold text-[#111B33] tabular-nums">
              {eyesh.valid && eyesh.weighted !== null ? `${eyesh.weighted} / 800` : '—'}
            </dd>
          </div>
          <div className="flex items-center justify-between">
            <dt className="text-[#5A6B86]">{isMn ? 'Тэнцэх сургууль' : 'Eligible Schools'}</dt>
            <dd className="font-mono font-bold text-[#0CA678] tabular-nums">
              {eligibleCount} / {UNIVERSITIES.length}
            </dd>
          </div>
          <div className="flex items-center justify-between">
            <dt className="text-[#5A6B86]">{isMn ? 'Голч дүн (GPA)' : 'Calculated GPA'}</dt>
            <dd className="font-mono font-bold text-[#111B33] tabular-nums">
              {gpaSummary.effectiveGpa !== null ? gpaSummary.effectiveGpa.toFixed(2) : '—'}
            </dd>
          </div>
        </dl>
      </div>
    </div>
  );

  return (
    <div className="edu-canvas-bg min-h-screen text-[#111B33]">
      {/* Persistent Desktop Left Sidebar (256px) */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-[#DFE6F2] bg-white lg:block">
        {renderSidebarBody()}
      </aside>

      {/* Mobile Slide-Over Sidebar Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-[#0F172A]/45 backdrop-blur-[2px]"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] border-r border-[#DFE6F2] bg-white shadow-2xl">
            {renderSidebarBody(() => setDrawerOpen(false))}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex min-h-screen flex-col lg:pl-64">
        {/* Sticky Top Utility Bar */}
        <header className="sticky top-0 z-20 border-b border-[#DFE6F2] bg-white/85 backdrop-blur-md">
          <div className="mx-auto flex h-16 max-w-[1160px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3 lg:hidden">
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#DFE6F2] bg-white text-[#111B33] hover:border-[#2563EB]"
                aria-label={isMn ? 'Цэс нээх' : 'Open menu'}
              >
                <Menu className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onSelectTab('start')}
                className="font-serif text-[16.5px] font-bold text-[#111B33] whitespace-nowrap"
              >
                EduGuide
              </button>
            </div>

            {/* Inline Global Search Input + Instant Dropdown */}
            <div ref={searchWrapRef} className="relative flex-1 max-w-lg">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
              <input
                ref={searchInputRef}
                type="search"
                value={searchQuery}
                onFocus={() => setSearchFocused(true)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSearchFocused(true);
                }}
                placeholder={
                  isMn
                    ? 'Сургууль, хөтөлбөр, тэтгэлэг хайх... (/)'
                    : 'Search universities, programs, scholarships... (/)'
                }
                aria-label={isMn ? 'Хайлт' : 'Global search'}
                className="h-10 w-full rounded-xl border border-[#DCE4F2] bg-[#F5F8FD] pl-10 pr-3.5 text-[13.5px] text-[#111B33] placeholder:text-[#7B8CA6] transition-colors focus:border-[#2563EB] focus:bg-white focus:outline-none"
              />

              {searchFocused && searchQuery.trim().length > 0 && (
                <div className="absolute left-0 right-0 top-full z-40 mt-2 overflow-hidden rounded-2xl border border-[#DCE4F2] bg-white shadow-xl">
                  {searchHits.length === 0 ? (
                    <div className="px-4 py-5 text-center text-[13px] text-[#5A6B86]">
                      {isMn ? 'Тохирох илэрц олдсонгүй.' : 'No matching results found.'}
                    </div>
                  ) : (
                    <ul className="max-h-80 divide-y divide-[#EEF2FA] overflow-y-auto">
                      {searchHits.map((hit) => (
                        <li key={hit.id}>
                          <button
                            type="button"
                            onClick={() => {
                              hit.onSelect();
                              setSearchFocused(false);
                              setSearchQuery('');
                            }}
                            className="flex w-full items-start justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-[#F5F8FD]"
                          >
                            <div className="min-w-0">
                              <div className="truncate text-[13.5px] font-semibold text-[#111B33]">
                                {hit.title}
                              </div>
                              <div className="truncate text-[12px] text-[#5A6B86]">{hit.subtitle}</div>
                            </div>
                            <span className="shrink-0 pt-0.5 text-[11px] font-bold text-[#2563EB]">
                              {hit.categoryLabel}
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>

            {/* Clean Language Switcher */}
            <div className="flex items-center gap-2 shrink-0">
              <div className="inline-flex rounded-xl border border-[#DCE4F2] bg-[#EEF3FB] p-0.5">
                <button
                  type="button"
                  onClick={() => onSetLang('mn')}
                  className={`rounded-lg px-3 py-1.5 text-[12px] font-bold transition-colors whitespace-nowrap ${
                    lang === 'mn' ? 'bg-white text-[#2563EB] shadow-xs' : 'text-[#5A6B86] hover:text-[#111B33]'
                  }`}
                >
                  МОН
                </button>
                <button
                  type="button"
                  onClick={() => onSetLang('en')}
                  className={`rounded-lg px-3 py-1.5 text-[12px] font-bold transition-colors whitespace-nowrap ${
                    lang === 'en' ? 'bg-white text-[#2563EB] shadow-xs' : 'text-[#5A6B86] hover:text-[#111B33]'
                  }`}
                >
                  ENG
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* Active View Content */}
        <main className="mx-auto w-full max-w-[1160px] flex-1 px-4 py-7 sm:px-6 lg:px-8 lg:py-9">
          {children}
        </main>

        {/* Quiet Editorial Footer */}
        <footer className="border-t border-[#DFE6F2] bg-white/85 backdrop-blur-sm">
          <div className="mx-auto flex max-w-[1160px] flex-col justify-between gap-5 px-4 py-6 text-[12.5px] text-[#5A6B86] sm:px-6 md:flex-row md:items-center lg:px-8">
            <div>
              <span className="font-serif font-bold text-[#111B33]">EduGuide Mongolia</span>
              <span className="mx-2 text-[#CBD5E1]">·</span>
              <span>
                {isMn
                  ? 'Их дээд сургуулийн элсэлт, ЭЕШ ба тэтгэлгийн хөтөч (2026)'
                  : 'Mongolia admissions, EYESH & scholarship guide (2026)'}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 font-medium">
              <a href="https://eyesh.eec.mn" target="_blank" rel="noopener noreferrer" className="hover:text-[#2563EB]">
                eyesh.eec.mn
              </a>
              <a href="https://elf.gov.mn" target="_blank" rel="noopener noreferrer" className="hover:text-[#2563EB]">
                elf.gov.mn
              </a>
              <a href="https://elselt.num.edu.mn" target="_blank" rel="noopener noreferrer" className="hover:text-[#2563EB]">
                NUM
              </a>
              <a href="https://admission.ufe.edu.mn" target="_blank" rel="noopener noreferrer" className="hover:text-[#2563EB]">
                UFE
              </a>
              <a href="https://www.mn.emb-japan.go.jp" target="_blank" rel="noopener noreferrer" className="hover:text-[#2563EB]">
                MEXT
              </a>
              <a href="https://www.studyinkorea.go.kr" target="_blank" rel="noopener noreferrer" className="hover:text-[#2563EB]">
                GKS
              </a>
            </div>
          </div>
        </footer>
      </div>

      {/* Inline Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed right-5 top-20 z-50 flex items-center gap-3 rounded-xl bg-[#111B33] px-4 py-3 text-[13px] font-medium text-white shadow-xl"
        >
          <span>{toastMessage}</span>
          <button
            type="button"
            onClick={onDismissToast}
            className="rounded p-1 text-slate-300 hover:bg-white/10 hover:text-white"
            aria-label="Dismiss notification"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
};
