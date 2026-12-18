import { useCallback, useEffect, useMemo, useState } from 'react';
import { AppShell } from './components/AppShell';
import { CareerView } from './components/CareerView';
import { EquivalencyView } from './components/EquivalencyView';
import { EyeshView } from './components/EyeshView';
import { GetStartedView } from './components/GetStartedView';
import { GpaView } from './components/GpaView';
import { MajorsView } from './components/MajorsView';
import { ScholarshipsView } from './components/ScholarshipsView';
import { UniversitiesView } from './components/UniversitiesView';
import {
  GPA_SCALES,
  MAJORS,
  RIASEC_PROFILES,
  RIASEC_QUESTIONS,
  SCHOLARSHIP_GUIDES,
  UNIVERSITIES,
} from './data/eduguideData';
import { GpaCourse, Lang, MainTab, RiasecKey } from './types';
import {
  computeEyeshState,
  computeGpaSummary,
  createSampleCourses,
  getScaleEntryByLetter,
  getScaleEntryByPct,
  safeStorageGet,
  safeStorageSet,
} from './utils/calculations';

const VALID_TABS: MainTab[] = [
  'start',
  'home',
  'quiz',
  'guides',
  'universities',
  'majors',
  'gpa',
  'equivalency',
];

const KEYS = {
  mainTab: 'eduguide_main_tab',
  lang: 'eduguide_lang',
  guide: 'eduguide_guide',
  guideFilter: 'eduguide_guide_filter',
  docChecks: 'eduguide_doc_checks',
  core: 'eduguide_core',
  sec: 'eduguide_sec',
  riasec: 'eduguide_riasec',
  careerMode: 'eduguide_career_mode',
  manualDomain: 'eduguide_manual_domain',
  manualMajor: 'eduguide_manual_major',
  uniFilter: 'eduguide_uni_filter',
  uniSort: 'eduguide_uni_sort',
  compare: 'eduguide_compare',
  gpaMode: 'eduguide_gpa_mode',
  gpaScale: 'eduguide_gpa_scale',
  gpaInputType: 'eduguide_gpa_input_type',
  gpaCourses: 'eduguide_gpa_courses',
  gpaPrevGpa: 'eduguide_gpa_prev_gpa',
  gpaPrevCredits: 'eduguide_gpa_prev_credits',
  gpaQuickPct: 'eduguide_gpa_quick_pct',
  eqMode: 'eduguide_eq_mode',
  eqExam: 'eduguide_eq_exam',
  eqIelts: 'eduguide_eq_ielts',
  eqSatMath: 'eduguide_eq_sat_math',
  eqSatRw: 'eduguide_eq_sat_rw',
  eqDocs: 'eduguide_eq_docs',
};

export default function App() {
  const [lang, setLangState] = useState<Lang>(() => {
    const saved = safeStorageGet(KEYS.lang, 'mn');
    return saved === 'en' ? 'en' : 'mn';
  });

  const [activeTab, setActiveTabState] = useState<MainTab>(() => {
    const hash = (window.location.hash || '').replace(/^#/, '') as MainTab;
    if (VALID_TABS.includes(hash)) return hash;
    const saved = safeStorageGet(KEYS.mainTab, 'start') as MainTab;
    return VALID_TABS.includes(saved) ? saved : 'start';
  });

  // EYESH score state
  const [coreRaw, setCoreRaw] = useState<string>(() => safeStorageGet(KEYS.core, '620'));
  const [secRaw, setSecRaw] = useState<string>(() => safeStorageGet(KEYS.sec, '580'));

  // Career / RIASEC state
  const [careerMode, setCareerModeState] = useState<'test' | 'manual'>(() =>
    safeStorageGet(KEYS.careerMode, 'test') === 'manual' ? 'manual' : 'test'
  );
  const [manualDomain, setManualDomainState] = useState<RiasecKey>(() => {
    const saved = safeStorageGet(KEYS.manualDomain, 'I') as RiasecKey;
    return RIASEC_PROFILES[saved] ? saved : 'I';
  });
  const [manualMajor, setManualMajorState] = useState<string>(() => {
    const saved = safeStorageGet(KEYS.manualMajor, '');
    return MAJORS.some((m) => m.id === saved) ? saved : '';
  });

  const [riasecState, setRiasecState] = useState<{
    answers: (number | null)[];
    step: number;
  }>(() => {
    const total = RIASEC_QUESTIONS.length;
    const fallback = { answers: new Array<number | null>(total).fill(null), step: 0 };
    const saved = safeStorageGet(KEYS.riasec, '');
    if (!saved) return fallback;
    try {
      const parsed = JSON.parse(saved);
      if (
        Array.isArray(parsed.answers) &&
        parsed.answers.length === total &&
        parsed.answers.every((v: unknown) => v === null || v === 0 || v === 1 || v === 2)
      ) {
        const firstEmpty = parsed.answers.indexOf(null);
        const step =
          firstEmpty === -1
            ? total
            : typeof parsed.step === 'number'
            ? Math.min(Math.max(0, parsed.step), firstEmpty)
            : firstEmpty;
        return { answers: parsed.answers, step };
      }
    } catch {
      // Ignore malformed stored state
    }
    return fallback;
  });

  // Scholarships state
  const [guideFilter, setGuideFilterState] = useState<'all' | 'domestic' | 'intl'>(() => {
    const saved = safeStorageGet(KEYS.guideFilter, 'all');
    return saved === 'domestic' || saved === 'intl' ? saved : 'all';
  });
  const [activeGuideId, setActiveGuideIdState] = useState<string>(() => {
    const saved = safeStorageGet(KEYS.guide, 'ilgeelt');
    return SCHOLARSHIP_GUIDES.some((g) => g.id === saved) ? saved : 'ilgeelt';
  });
  const [docChecks, setDocChecks] = useState<Record<string, number[]>>(() => {
    const saved = safeStorageGet(KEYS.docChecks, '');
    if (!saved) return {};
    try {
      const parsed = JSON.parse(saved);
      if (parsed && typeof parsed === 'object') return parsed;
    } catch {
      // Ignore malformed checklist
    }
    return {};
  });

  // Universities state
  const [uniFilter, setUniFilterState] = useState<
    'all' | 'eligible' | 'public' | 'private' | 'intl'
  >(() => {
    const saved = safeStorageGet(KEYS.uniFilter, 'all');
    return ['all', 'eligible', 'public', 'private', 'intl'].includes(saved)
      ? (saved as 'all' | 'eligible' | 'public' | 'private' | 'intl')
      : 'all';
  });
  const [uniSort, setUniSortState] = useState<'default' | 'asc' | 'desc' | 'name'>(() => {
    const saved = safeStorageGet(KEYS.uniSort, 'default');
    return ['default', 'asc', 'desc', 'name'].includes(saved)
      ? (saved as 'default' | 'asc' | 'desc' | 'name')
      : 'default';
  });
  const [compareIds, setCompareIds] = useState<string[]>(() => {
    const saved = safeStorageGet(KEYS.compare, '');
    if (!saved) return [];
    try {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) {
        const valid = new Set(UNIVERSITIES.map((u) => u.id));
        return parsed.filter((id) => valid.has(id)).slice(0, 3);
      }
    } catch {
      // Ignore malformed compare list
    }
    return [];
  });

  // GPA state
  const [gpaMode, setGpaModeState] = useState<'courses' | 'convert'>(() =>
    safeStorageGet(KEYS.gpaMode, 'courses') === 'convert' ? 'convert' : 'courses'
  );
  const [gpaScale, setGpaScaleState] = useState<'mn_uni' | 'intl'>(() =>
    safeStorageGet(KEYS.gpaScale, 'mn_uni') === 'intl' ? 'intl' : 'mn_uni'
  );
  const [gpaInputType, setGpaInputTypeState] = useState<'letter' | 'percent'>(() =>
    safeStorageGet(KEYS.gpaInputType, 'letter') === 'percent' ? 'percent' : 'letter'
  );
  const [gpaCourses, setGpaCourses] = useState<GpaCourse[]>(() => {
    const saved = safeStorageGet(KEYS.gpaCourses, '');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.slice(0, 30).map((c, idx) => ({
            id: typeof c.id === 'string' ? c.id : `c_${idx}_${Date.now()}`,
            name: typeof c.name === 'string' ? c.name : '',
            credits: c.credits !== undefined ? String(c.credits) : '3',
            letter: typeof c.letter === 'string' ? c.letter : 'A',
            percent: c.percent !== undefined ? String(c.percent) : '95',
          }));
        }
      } catch {
        // Ignore
      }
    }
    return createSampleCourses('mn');
  });
  const [gpaPrevGpa, setGpaPrevGpa] = useState<string>(() => safeStorageGet(KEYS.gpaPrevGpa, ''));
  const [gpaPrevCredits, setGpaPrevCredits] = useState<string>(() =>
    safeStorageGet(KEYS.gpaPrevCredits, '')
  );
  const [gpaQuickPct, setGpaQuickPct] = useState<string>(() =>
    safeStorageGet(KEYS.gpaQuickPct, '88')
  );

  // Equivalency state
  const [eqMode, setEqModeState] = useState<'calc' | 'guide'>(() =>
    safeStorageGet(KEYS.eqMode, 'calc') === 'guide' ? 'guide' : 'calc'
  );
  const [eqExam, setEqExamState] = useState<'ielts' | 'sat'>(() =>
    safeStorageGet(KEYS.eqExam, 'ielts') === 'sat' ? 'sat' : 'ielts'
  );
  const [eqIelts, setEqIelts] = useState<string>(() => safeStorageGet(KEYS.eqIelts, '6.5'));
  const [eqSatMath, setEqSatMath] = useState<string>(() => safeStorageGet(KEYS.eqSatMath, '710'));
  const [eqSatRw, setEqSatRw] = useState<string>(() => safeStorageGet(KEYS.eqSatRw, '640'));
  const [eqDocChecks, setEqDocChecks] = useState<number[]>(() => {
    const saved = safeStorageGet(KEYS.eqDocs, '');
    if (!saved) return [];
    try {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) return parsed;
    } catch {
      // Ignore
    }
    return [];
  });

  // Highlight & Toast
  const [highlightedUniId, setHighlightedUniId] = useState<string | null>(null);
  const [highlightedMajorId, setHighlightedMajorId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const t = setTimeout(() => setToastMessage(null), 3200);
    return () => clearTimeout(t);
  }, [toastMessage]);

  // Derived states
  const eyesh = useMemo(() => computeEyeshState(coreRaw, secRaw), [coreRaw, secRaw]);
  const gpaSummary = useMemo(
    () => computeGpaSummary(gpaCourses, gpaScale, gpaInputType, gpaPrevGpa, gpaPrevCredits),
    [gpaCourses, gpaScale, gpaInputType, gpaPrevGpa, gpaPrevCredits]
  );

  // Sync html lang & title
  useEffect(() => {
    document.documentElement.lang = lang;
    document.title =
      lang === 'mn'
        ? 'EduGuide Mongolia — Их Сургууль, Элсэлт ба Тэтгэлгийн Хөтөч'
        : 'EduGuide Mongolia — Universities, Admissions & Scholarships Guide';
  }, [lang]);

  // Hash navigation listener
  useEffect(() => {
    const onHash = () => {
      const h = (window.location.hash || '').replace(/^#/, '') as MainTab;
      if (VALID_TABS.includes(h)) {
        setActiveTabState(h);
      }
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const selectTab = useCallback((tab: MainTab, skipScroll = false) => {
    setActiveTabState(tab);
    safeStorageSet(KEYS.mainTab, tab);
    try {
      window.history.replaceState(null, '', `#${tab}`);
    } catch {
      // Ignore history errors
    }
    if (!skipScroll) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const setLang = (next: Lang) => {
    setLangState(next);
    safeStorageSet(KEYS.lang, next);
  };

  // EYESH handlers
  const handleCoreChange = (val: string) => {
    setCoreRaw(val);
    safeStorageSet(KEYS.core, val);
  };
  const handleSecChange = (val: string) => {
    setSecRaw(val);
    safeStorageSet(KEYS.sec, val);
  };
  const handleApplyPreset = (core: number, sec: number) => {
    handleCoreChange(String(core));
    handleSecChange(String(sec));
  };

  // Career handlers
  const handleSetCareerMode = (mode: 'test' | 'manual') => {
    setCareerModeState(mode);
    safeStorageSet(KEYS.careerMode, mode);
  };
  const handleSubmitRiasec = (pts: number) => {
    setRiasecState((prev) => {
      const nextAnswers = [...prev.answers];
      nextAnswers[prev.step] = pts;
      const next = { answers: nextAnswers, step: prev.step + 1 };
      safeStorageSet(KEYS.riasec, JSON.stringify(next));
      return next;
    });
  };
  const handlePrevRiasec = () => {
    setRiasecState((prev) => {
      const next = { ...prev, step: Math.max(0, prev.step - 1) };
      safeStorageSet(KEYS.riasec, JSON.stringify(next));
      return next;
    });
  };
  const handleResetRiasec = () => {
    const next = { answers: new Array<number | null>(RIASEC_QUESTIONS.length).fill(null), step: 0 };
    setRiasecState(next);
    safeStorageSet(KEYS.riasec, JSON.stringify(next));
  };

  // Scholarship handlers
  const handleSetGuideFilter = (f: 'all' | 'domestic' | 'intl') => {
    setGuideFilterState(f);
    safeStorageSet(KEYS.guideFilter, f);
  };
  const handleSelectGuide = (id: string) => {
    setActiveGuideIdState(id);
    safeStorageSet(KEYS.guide, id);
  };
  const handleToggleDocCheck = (guideId: string, idx: number) => {
    setDocChecks((prev) => {
      const arr = Array.isArray(prev[guideId]) ? [...prev[guideId]] : [];
      const pos = arr.indexOf(idx);
      if (pos !== -1) arr.splice(pos, 1);
      else arr.push(idx);
      const next = { ...prev, [guideId]: arr };
      safeStorageSet(KEYS.docChecks, JSON.stringify(next));
      return next;
    });
  };

  // University handlers
  const handleSetUniFilter = (f: 'all' | 'eligible' | 'public' | 'private' | 'intl') => {
    setUniFilterState(f);
    safeStorageSet(KEYS.uniFilter, f);
  };
  const handleSetUniSort = (s: 'default' | 'asc' | 'desc' | 'name') => {
    setUniSortState(s);
    safeStorageSet(KEYS.uniSort, s);
  };
  const handleToggleCompare = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) {
        const next = prev.filter((item) => item !== id);
        safeStorageSet(KEYS.compare, JSON.stringify(next));
        return next;
      }
      if (prev.length >= 3) {
        showToast(
          lang === 'mn'
            ? 'Дээд тал нь 3 их сургууль зэрэг харьцуулах боломжтой.'
            : 'You can compare up to 3 universities at once.'
        );
        return prev;
      }
      const next = [...prev, id];
      safeStorageSet(KEYS.compare, JSON.stringify(next));
      return next;
    });
  };
  const handleClearCompare = () => {
    setCompareIds([]);
    safeStorageSet(KEYS.compare, JSON.stringify([]));
  };

  // GPA handlers
  const persistCourses = (next: GpaCourse[]) => {
    setGpaCourses(next);
    safeStorageSet(KEYS.gpaCourses, JSON.stringify(next));
  };
  const handleSetGpaScale = (scaleId: 'mn_uni' | 'intl') => {
    setGpaScaleState(scaleId);
    safeStorageSet(KEYS.gpaScale, scaleId);
    const scale = GPA_SCALES[scaleId];
    const validLetters = new Set(scale.rows.map((r) => r.letter));
    const adjusted = gpaCourses.map((c) => {
      if (validLetters.has(c.letter)) return c;
      const entry = getScaleEntryByPct(parseFloat(c.percent), scale) || scale.rows[0];
      return { ...c, letter: entry.letter };
    });
    persistCourses(adjusted);
  };
  const handleSetGpaInputType = (t: 'letter' | 'percent') => {
    const scale = GPA_SCALES[gpaScale];
    const synced = gpaCourses.map((c) => {
      if (t === 'percent' && gpaInputType === 'letter') {
        const entry = getScaleEntryByLetter(c.letter, scale);
        const pctVal =
          !c.percent || Number.isNaN(parseFloat(c.percent))
            ? String(Math.round((entry.minPct + entry.maxPct) / 2))
            : c.percent;
        return { ...c, percent: pctVal };
      }
      if (t === 'letter' && gpaInputType === 'percent') {
        const entry = getScaleEntryByPct(parseFloat(c.percent), scale);
        return entry ? { ...c, letter: entry.letter } : c;
      }
      return c;
    });
    setGpaInputTypeState(t);
    safeStorageSet(KEYS.gpaInputType, t);
    persistCourses(synced);
  };
  const handleUpdateCourse = (idx: number, field: keyof GpaCourse, val: string) => {
    const scale = GPA_SCALES[gpaScale];
    const next = gpaCourses.map((c, i) => {
      if (i !== idx) return c;
      const updated = { ...c, [field]: val };
      if (field === 'letter') {
        const entry = getScaleEntryByLetter(val, scale);
        updated.percent = String(Math.round((entry.minPct + entry.maxPct) / 2));
      } else if (field === 'percent') {
        const entry = getScaleEntryByPct(parseFloat(val), scale);
        if (entry) updated.letter = entry.letter;
      }
      return updated;
    });
    persistCourses(next);
  };

  // Search Jump handlers
  const handleJumpToUni = (id: string) => {
    handleSetUniFilter('all');
    selectTab('universities', true);
    setHighlightedUniId(id);
    setTimeout(() => {
      document.getElementById(`uni-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 80);
    setTimeout(() => setHighlightedUniId(null), 2600);
  };
  const handleJumpToMajor = (id: string) => {
    selectTab('majors', true);
    setHighlightedMajorId(id);
    setTimeout(() => {
      document.getElementById(`major-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 80);
    setTimeout(() => setHighlightedMajorId(null), 2600);
  };
  const handleJumpToGuide = (id: string) => {
    handleSetGuideFilter('all');
    handleSelectGuide(id);
    selectTab('guides');
  };

  // Equivalency -> EYESH transfer
  const handleApplyEqToEyesh = (slot: 'core' | 'sec' | 'both', scoreA: number, scoreB?: number) => {
    if (slot === 'both' && scoreB !== undefined) {
      handleCoreChange(String(Math.round(scoreA)));
      handleSecChange(String(Math.round(scoreB)));
    } else if (slot === 'core') {
      handleCoreChange(String(Math.round(scoreA)));
    } else {
      handleSecChange(String(Math.round(scoreA)));
    }
    showToast(
      lang === 'mn'
        ? 'Дүйцүүлсэн оноо ЭЕШ тооцоолуурт орлоо.'
        : 'Converted score applied to EYESH Calculator.'
    );
    selectTab('home');
  };

  return (
    <AppShell
      lang={lang}
      onSetLang={setLang}
      activeTab={activeTab}
      onSelectTab={selectTab}
      eyesh={eyesh}
      gpaSummary={gpaSummary}
      onJumpToUni={handleJumpToUni}
      onJumpToMajor={handleJumpToMajor}
      onJumpToGuide={handleJumpToGuide}
      toastMessage={toastMessage}
      onDismissToast={() => setToastMessage(null)}
    >
      {activeTab === 'start' && (
        <GetStartedView
          lang={lang}
          eyesh={eyesh}
          gpaSummary={gpaSummary}
          riasecAnswers={riasecState.answers}
          careerMode={careerMode}
          manualDomain={manualDomain}
          manualMajor={manualMajor}
          compareIds={compareIds}
          docChecks={docChecks}
          onSelectTab={selectTab}
        />
      )}

      {activeTab === 'home' && (
        <EyeshView
          lang={lang}
          coreRaw={coreRaw}
          secRaw={secRaw}
          eyesh={eyesh}
          onChangeCore={handleCoreChange}
          onChangeSec={handleSecChange}
          onApplyPreset={handleApplyPreset}
          onFilterEligible={() => {
            handleSetUniFilter('eligible');
            selectTab('universities');
          }}
          onSelectTab={selectTab}
        />
      )}

      {activeTab === 'quiz' && (
        <CareerView
          lang={lang}
          careerMode={careerMode}
          onSetCareerMode={handleSetCareerMode}
          answers={riasecState.answers}
          quizStep={riasecState.step}
          onSubmitAnswer={handleSubmitRiasec}
          onPrevStep={handlePrevRiasec}
          onResetQuiz={handleResetRiasec}
          manualDomain={manualDomain}
          onSelectManualDomain={(k) => {
            setManualDomainState(k);
            safeStorageSet(KEYS.manualDomain, k);
          }}
          manualMajor={manualMajor}
          onSelectManualMajor={(id) => {
            const next = manualMajor === id ? '' : id;
            setManualMajorState(next);
            safeStorageSet(KEYS.manualMajor, next);
          }}
          onSelectTab={selectTab}
        />
      )}

      {activeTab === 'guides' && (
        <ScholarshipsView
          lang={lang}
          guideFilter={guideFilter}
          onSetGuideFilter={handleSetGuideFilter}
          activeGuideId={activeGuideId}
          onSelectGuide={handleSelectGuide}
          docChecks={docChecks}
          onToggleDocCheck={handleToggleDocCheck}
        />
      )}

      {activeTab === 'universities' && (
        <UniversitiesView
          lang={lang}
          eyesh={eyesh}
          uniFilter={uniFilter}
          onSetUniFilter={handleSetUniFilter}
          uniSort={uniSort}
          onSetUniSort={handleSetUniSort}
          compareIds={compareIds}
          onToggleCompare={handleToggleCompare}
          onClearCompare={handleClearCompare}
          highlightedUniId={highlightedUniId}
          onSelectTab={selectTab}
        />
      )}

      {activeTab === 'majors' && (
        <MajorsView lang={lang} highlightedMajorId={highlightedMajorId} />
      )}

      {activeTab === 'gpa' && (
        <GpaView
          lang={lang}
          gpaMode={gpaMode}
          onSetGpaMode={(m) => {
            setGpaModeState(m);
            safeStorageSet(KEYS.gpaMode, m);
          }}
          gpaScale={gpaScale}
          onSetGpaScale={handleSetGpaScale}
          gpaInputType={gpaInputType}
          onSetGpaInputType={handleSetGpaInputType}
          courses={gpaCourses}
          onUpdateCourse={handleUpdateCourse}
          onAddCourse={() =>
            persistCourses([
              ...gpaCourses,
              { id: `c_${Date.now()}`, name: '', credits: '3', letter: 'A', percent: '95' },
            ])
          }
          onRemoveCourse={(idx) => {
            if (gpaCourses.length <= 1) return;
            persistCourses(gpaCourses.filter((_, i) => i !== idx));
          }}
          onLoadSample={() => persistCourses(createSampleCourses(lang))}
          onClearCourses={() => {
            persistCourses([
              { id: `c_${Date.now()}`, name: '', credits: '3', letter: 'A', percent: '95' },
            ]);
            setGpaPrevGpa('');
            setGpaPrevCredits('');
            safeStorageSet(KEYS.gpaPrevGpa, '');
            safeStorageSet(KEYS.gpaPrevCredits, '');
          }}
          prevGpa={gpaPrevGpa}
          prevCredits={gpaPrevCredits}
          onUpdatePrevGpa={(v) => {
            setGpaPrevGpa(v);
            safeStorageSet(KEYS.gpaPrevGpa, v);
          }}
          onUpdatePrevCredits={(v) => {
            setGpaPrevCredits(v);
            safeStorageSet(KEYS.gpaPrevCredits, v);
          }}
          quickPct={gpaQuickPct}
          onUpdateQuickPct={(v) => {
            setGpaQuickPct(v);
            safeStorageSet(KEYS.gpaQuickPct, v);
          }}
          onUpdateQuickGpa={(midPct) => {
            setGpaQuickPct(midPct);
            safeStorageSet(KEYS.gpaQuickPct, midPct);
          }}
          gpaSummary={gpaSummary}
          onJumpToGuide={handleJumpToGuide}
        />
      )}

      {activeTab === 'equivalency' && (
        <EquivalencyView
          lang={lang}
          eqMode={eqMode}
          onSetEqMode={(m) => {
            setEqModeState(m);
            safeStorageSet(KEYS.eqMode, m);
          }}
          eqExam={eqExam}
          onSetEqExam={(ex) => {
            setEqExamState(ex);
            safeStorageSet(KEYS.eqExam, ex);
          }}
          ieltsScore={eqIelts}
          onChangeIelts={(v) => {
            setEqIelts(v);
            safeStorageSet(KEYS.eqIelts, v);
          }}
          satMath={eqSatMath}
          onChangeSatMath={(v) => {
            setEqSatMath(v);
            safeStorageSet(KEYS.eqSatMath, v);
          }}
          satRw={eqSatRw}
          onChangeSatRw={(v) => {
            setEqSatRw(v);
            safeStorageSet(KEYS.eqSatRw, v);
          }}
          eqDocChecks={eqDocChecks}
          onToggleEqDoc={(idx) => {
            setEqDocChecks((prev) => {
              const next = prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx];
              safeStorageSet(KEYS.eqDocs, JSON.stringify(next));
              return next;
            });
          }}
          onApplyToEyesh={handleApplyEqToEyesh}
        />
      )}
    </AppShell>
  );
}
