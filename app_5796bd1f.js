(function () {
  const DATA = window.EDUGUIDE_DATA;
  const STORAGE_KEYS = {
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
    eqDocs: 'eduguide_eq_docs'
  };

  const VALID_MAIN_TABS = ['start', 'home', 'quiz', 'guides', 'universities', 'majors', 'gpa', 'equivalency'];

  function safeStorageGet(key, fallback) {
    try {
      const val = localStorage.getItem(key);
      return val !== null ? val : fallback;
    } catch {
      return fallback;
    }
  }

  function safeStorageSet(key, val) {
    try {
      localStorage.setItem(key, val);
    } catch {
      // Ignore storage errors
    }
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  const initialHashTab = (window.location.hash || '').replace(/^#/, '');
  let activeMainTab = VALID_MAIN_TABS.includes(initialHashTab)
    ? initialHashTab
    : safeStorageGet(STORAGE_KEYS.mainTab, 'start');
  if (!VALID_MAIN_TABS.includes(activeMainTab)) activeMainTab = 'start';

  let currentLang = safeStorageGet(STORAGE_KEYS.lang, 'mn');
  if (currentLang !== 'mn' && currentLang !== 'en') currentLang = 'mn';

  let careerMode = safeStorageGet(STORAGE_KEYS.careerMode, 'test');
  if (careerMode !== 'test' && careerMode !== 'manual') careerMode = 'test';

  let manualDomain = safeStorageGet(STORAGE_KEYS.manualDomain, 'I');
  if (!DATA.riasecProfiles[manualDomain]) manualDomain = 'I';

  let manualMajor = safeStorageGet(STORAGE_KEYS.manualMajor, '');
  if (manualMajor && !DATA.majors.some(m => m.id === manualMajor)) manualMajor = '';

  let activeGuide = safeStorageGet(STORAGE_KEYS.guide, 'ilgeelt');
  if (!DATA.guides[activeGuide]) activeGuide = 'ilgeelt';

  let guideFilter = safeStorageGet(STORAGE_KEYS.guideFilter, 'all');
  if (!['all', 'domestic', 'intl'].includes(guideFilter)) guideFilter = 'all';

  let docChecks = {};
  (function restoreDocChecks() {
    const saved = safeStorageGet(STORAGE_KEYS.docChecks, '');
    if (!saved) return;
    try {
      const parsed = JSON.parse(saved);
      if (parsed && typeof parsed === 'object') docChecks = parsed;
    } catch {
      // Ignore malformed checklist state
    }
  })();

  let uniFilter = safeStorageGet(STORAGE_KEYS.uniFilter, 'all');
  if (!['all', 'eligible', 'public', 'private', 'intl'].includes(uniFilter)) uniFilter = 'all';

  let uniSort = safeStorageGet(STORAGE_KEYS.uniSort, 'default');
  if (!['default', 'asc', 'desc', 'name'].includes(uniSort)) uniSort = 'default';

  let compareIds = [];
  (function restoreCompare() {
    const saved = safeStorageGet(STORAGE_KEYS.compare, '');
    if (!saved) return;
    try {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) {
        const validSet = new Set(DATA.universities.map(u => u.id));
        compareIds = parsed.filter(id => validSet.has(id)).slice(0, 3);
      }
    } catch {
      // Ignore malformed stored compare list
    }
  })();

  const totalQuestions = DATA.riasecQuestions.length;
  let riasecAnswers = new Array(totalQuestions).fill(null);
  let quizStep = 0;

  (function restoreRiasec() {
    const saved = safeStorageGet(STORAGE_KEYS.riasec, '');
    if (!saved) return;
    try {
      const parsed = JSON.parse(saved);
      if (
        Array.isArray(parsed.answers) &&
        parsed.answers.length === totalQuestions &&
        parsed.answers.every(v => v === null || v === 0 || v === 1 || v === 2)
      ) {
        riasecAnswers = parsed.answers;
        const firstUnanswered = riasecAnswers.indexOf(null);
        if (firstUnanswered === -1) {
          quizStep = totalQuestions;
        } else if (typeof parsed.step === 'number' && parsed.step >= 0 && parsed.step <= totalQuestions) {
          quizStep = Math.min(parsed.step, firstUnanswered);
        } else {
          quizStep = firstUnanswered;
        }
      }
    } catch {
      // Ignore malformed stored state
    }
  })();

  let gpaMode = safeStorageGet(STORAGE_KEYS.gpaMode, 'courses');
  if (gpaMode !== 'courses' && gpaMode !== 'convert') gpaMode = 'courses';

  let gpaScale = safeStorageGet(STORAGE_KEYS.gpaScale, 'mn_uni');
  if (!DATA.gpaScales || !DATA.gpaScales[gpaScale]) gpaScale = 'mn_uni';

  let gpaInputType = safeStorageGet(STORAGE_KEYS.gpaInputType, 'letter');
  if (gpaInputType !== 'letter' && gpaInputType !== 'percent') gpaInputType = 'letter';

  function createSampleCourses() {
    const isMn = currentLang === 'mn';
    return [
      { id: 'c1', name: isMn ? 'Математик' : 'Calculus / Mathematics', credits: '3', letter: 'A', percent: '96' },
      { id: 'c2', name: isMn ? 'Англи хэл' : 'Academic English', credits: '3', letter: 'A-', percent: '92' },
      { id: 'c3', name: isMn ? 'Програмчлал / МТ' : 'Computer Science', credits: '3', letter: 'B', percent: '87' },
      { id: 'c4', name: isMn ? 'Физик / Шинжлэх ухаан' : 'Physics / Science', credits: '3', letter: 'A', percent: '95' }
    ];
  }

  let gpaCourses = createSampleCourses();
  (function restoreGpaCourses() {
    const saved = safeStorageGet(STORAGE_KEYS.gpaCourses, '');
    if (!saved) return;
    try {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        gpaCourses = parsed.slice(0, 30).map((c, idx) => ({
          id: typeof c.id === 'string' ? c.id : `c_${idx}_${Date.now()}`,
          name: typeof c.name === 'string' ? c.name : '',
          credits: c.credits !== undefined ? String(c.credits) : '3',
          letter: typeof c.letter === 'string' ? c.letter : 'A',
          percent: c.percent !== undefined ? String(c.percent) : '95'
        }));
      }
    } catch {
      // Ignore malformed courses
    }
  })();

  let gpaPrevGpa = safeStorageGet(STORAGE_KEYS.gpaPrevGpa, '');
  let gpaPrevCredits = safeStorageGet(STORAGE_KEYS.gpaPrevCredits, '');
  let gpaQuickPct = parseFloat(safeStorageGet(STORAGE_KEYS.gpaQuickPct, '88'));
  if (Number.isNaN(gpaQuickPct) || gpaQuickPct < 0 || gpaQuickPct > 100) gpaQuickPct = 88;

  let eqMode = safeStorageGet(STORAGE_KEYS.eqMode, 'calc');
  if (eqMode !== 'calc' && eqMode !== 'guide') eqMode = 'calc';

  let eqExam = safeStorageGet(STORAGE_KEYS.eqExam, 'ielts');
  if (eqExam !== 'ielts' && eqExam !== 'sat') eqExam = 'ielts';

  let eqIelts = parseFloat(safeStorageGet(STORAGE_KEYS.eqIelts, '6.5'));
  if (Number.isNaN(eqIelts) || eqIelts < 0 || eqIelts > 9) eqIelts = 6.5;

  let eqSatMath = parseInt(safeStorageGet(STORAGE_KEYS.eqSatMath, '710'), 10);
  if (Number.isNaN(eqSatMath) || eqSatMath < 200 || eqSatMath > 800) eqSatMath = 710;

  let eqSatRw = parseInt(safeStorageGet(STORAGE_KEYS.eqSatRw, '640'), 10);
  if (Number.isNaN(eqSatRw) || eqSatRw < 200 || eqSatRw > 800) eqSatRw = 640;

  let eqDocChecks = [];
  (function restoreEqDocChecks() {
    const saved = safeStorageGet(STORAGE_KEYS.eqDocs, '');
    if (!saved) return;
    try {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) eqDocChecks = parsed;
    } catch {
      // Ignore malformed checklist state
    }
  })();

  function saveRiasecState() {
    safeStorageSet(
      STORAGE_KEYS.riasec,
      JSON.stringify({ step: quizStep, answers: riasecAnswers })
    );
  }

  function computeRiasecScores() {
    const scores = { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 };
    DATA.riasecQuestions.forEach((q, idx) => {
      const ans = riasecAnswers[idx];
      if (typeof ans === 'number') {
        scores[q.type] += ans;
      }
    });
    return scores;
  }

  function getEyeshState() {
    const coreEl = document.getElementById('coreScore');
    const secEl = document.getElementById('secScore');
    const core = parseInt(coreEl.value, 10);
    const sec = parseInt(secEl.value, 10);

    const valid =
      Number.isInteger(core) &&
      Number.isInteger(sec) &&
      core >= 200 &&
      core <= 800 &&
      sec >= 200 &&
      sec <= 800;

    return {
      valid,
      core: Number.isNaN(core) ? 0 : core,
      sec: Number.isNaN(sec) ? 0 : sec,
      weighted: valid ? Math.round(core * 0.7 + sec * 0.3) : null
    };
  }

  function getUniCardCategory(u) {
    if (u.category === 'intl') return 'intl';
    if (u.type_en === 'Joint Int\'l') return 'joint';
    if (u.type_en === 'Private') return 'private';
    return 'public';
  }

  function renderRiasecQuiz() {
    const box = document.getElementById('riasecContainer');

    if (quizStep < totalQuestions) {
      const q = DATA.riasecQuestions[quizStep];
      const pct = Math.round((quizStep / totalQuestions) * 100);
      const currentAns = riasecAnswers[quizStep];

      box.innerHTML = `
        <div class="riasec-top">
          <span class="riasec-badge">HOLLAND RIASEC ASSESSMENT</span>
          <span class="num-tabular" style="font-size:13px; font-weight:700; color:#5a6577;">
            ${currentLang === 'mn' ? `Асуулт ${quizStep + 1} / ${totalQuestions}` : `Question ${quizStep + 1} of ${totalQuestions}`}
          </span>
        </div>
        <div class="progress-track" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100">
          <div class="progress-fill" style="width:${pct}%"></div>
        </div>
        <div class="q-statement">${escapeHtml(currentLang === 'mn' ? q.mn : q.en)}</div>
        <div class="likert-grid">
          <button type="button" class="likert-btn ${currentAns === 2 ? 'selected' : ''}" onclick="submitRiasec(2)">
            ${currentLang === 'mn' ? '✅ Маш их сонирхдог (2)' : '✅ Strongly Agree (2)'}
          </button>
          <button type="button" class="likert-btn ${currentAns === 1 ? 'selected' : ''}" onclick="submitRiasec(1)">
            ${currentLang === 'mn' ? '👍 Дунд зэрэг (1)' : '👍 Somewhat Agree (1)'}
          </button>
          <button type="button" class="likert-btn ${currentAns === 0 ? 'selected' : ''}" onclick="submitRiasec(0)">
            ${currentLang === 'mn' ? '➖ Сонирхдоггүй (0)' : '➖ Disagree (0)'}
          </button>
        </div>
        <div class="quiz-controls">
          <button type="button" class="btn-secondary-sm" onclick="prevRiasec()" ${quizStep === 0 ? 'disabled' : ''}>
            ← ${currentLang === 'mn' ? 'Өмнөх асуулт' : 'Previous'}
          </button>
          <button type="button" class="btn-secondary-sm" onclick="resetRiasec()">
            🔄 ${currentLang === 'mn' ? 'Шинээр эхлэх' : 'Restart'}
          </button>
        </div>
      `;
      return;
    }

    const scores = computeRiasecScores();
    const sorted = Object.entries(scores).sort((a, b) => b[1] - a[1]);
    const top1Key = sorted[0][0];
    const top2Key = sorted[1][0];
    const top1 = DATA.riasecProfiles[top1Key];
    const top2 = DATA.riasecProfiles[top2Key];
    const allZero = sorted[0][1] === 0;

    const top1Label = currentLang === 'mn' ? top1.short_mn : top1.short_en;
    const barsHtml = sorted
      .map(([key, val], idx) => {
        const profile = DATA.riasecProfiles[key];
        const label = `${key} · ${currentLang === 'mn' ? profile.short_mn.split(' ')[0] : profile.short_en}`;
        const widthPct = Math.round((val / 4) * 100);
        return `
          <div class="bar-row">
            <span class="bar-label">${escapeHtml(label)}</span>
            <div class="bar-track"><div class="bar-fill ${idx < 2 ? 'top' : ''}" style="width:${widthPct}%"></div></div>
            <span class="bar-val">${val} / 4</span>
          </div>
        `;
      })
      .join('');

    box.innerHTML = `
      <div class="riasec-top">
        <span class="riasec-badge">${currentLang === 'mn' ? 'ТАНЫ МЭРГЭЖЛИЙН ПРОФАЙЛ БЭЛЭН БОЛЛОО' : 'YOUR CAREER PROFILE IS READY'}</span>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button type="button" class="btn-secondary-sm" onclick="prevRiasec()">
            ← ${currentLang === 'mn' ? 'Буцаж засах' : 'Edit Answers'}
          </button>
          <button type="button" class="btn-secondary-sm" onclick="resetRiasec()">
            🔄 ${currentLang === 'mn' ? 'Дахин өгөх' : 'Retake Test'}
          </button>
        </div>
      </div>
      <h3 style="font-family:'Merriweather',serif; color:#0b2447; font-size:19px; margin-bottom:6px;">
        ${allZero
          ? (currentLang === 'mn' ? 'Та бүх асуултад 0 оноо өгсөн тул дахин сонирхлоо сонгоно уу.' : 'You scored 0 across all items—try retaking with your strongest interests.')
          : (currentLang === 'mn'
              ? `Таны давамгайлах хэв шинж: ${top1Key}${top2Key} (${top1Label})`
              : `Your Top Holland Code: ${top1Key}${top2Key} (${top1Label})`)}
      </h3>
      <div class="riasec-result-grid">
        <div class="trait-card">
          <strong style="color:#0b2447; font-size:14px;">1. ${escapeHtml(currentLang === 'mn' ? top1.code_mn : top1.code_en)} (${sorted[0][1]}/4)</strong>
          <p style="font-size:13px; margin:6px 0;"><strong>🎓 ${currentLang === 'mn' ? 'Тохирох мэргэжил:' : 'Recommended Majors:'}</strong> ${escapeHtml(currentLang === 'mn' ? top1.majors_mn : top1.majors_en)}</p>
          <p style="font-size:12px; color:#5a6577;"><strong>📝 ${currentLang === 'mn' ? 'ЭЕШ:' : 'EYESH:'}</strong> ${escapeHtml(currentLang === 'mn' ? top1.eyesh_mn : top1.eyesh_en)}</p>
          <p style="font-size:12px; color:#15803d; font-weight:700; margin-top:4px;">🏛️ ${escapeHtml(top1.unis)}</p>
        </div>
        <div class="trait-card">
          <strong style="color:#0b2447; font-size:14px;">2. ${escapeHtml(currentLang === 'mn' ? top2.code_mn : top2.code_en)} (${sorted[1][1]}/4)</strong>
          <p style="font-size:13px; margin:6px 0;"><strong>🎓 ${currentLang === 'mn' ? 'Хавсаргах чиглэл:' : 'Secondary Fit:'}</strong> ${escapeHtml(currentLang === 'mn' ? top2.majors_mn : top2.majors_en)}</p>
          <p style="font-size:12px; color:#5a6577;"><strong>📝 ${currentLang === 'mn' ? 'ЭЕШ:' : 'EYESH:'}</strong> ${escapeHtml(currentLang === 'mn' ? top2.eyesh_mn : top2.eyesh_en)}</p>
          <p style="font-size:12px; color:#15803d; font-weight:700; margin-top:4px;">🏛️ ${escapeHtml(top2.unis)}</p>
        </div>
      </div>
      <div class="riasec-chart">
        <div class="riasec-chart-title">${currentLang === 'mn' ? '📊 6 хэв шинжийн бүрэн үзүүлэлт' : '📊 Full 6-Domain RIASEC Breakdown'}</div>
        ${barsHtml}
      </div>
    `;
  }

  window.submitRiasec = function (pts) {
    riasecAnswers[quizStep] = pts;
    quizStep++;
    saveRiasecState();
    renderRiasecQuiz();
    renderGetStarted();
  };

  window.prevRiasec = function () {
    if (quizStep > 0) {
      quizStep--;
      saveRiasecState();
      renderRiasecQuiz();
      renderGetStarted();
    }
  };

  window.resetRiasec = function () {
    quizStep = 0;
    riasecAnswers = new Array(totalQuestions).fill(null);
    saveRiasecState();
    renderRiasecQuiz();
    renderGetStarted();
  };

  function renderManualCareer() {
    const box = document.getElementById('manualCareerContainer');
    if (!box) return;

    const isMn = currentLang === 'mn';
    const domainKeys = Object.keys(DATA.riasecProfiles);
    const selectedProfile = DATA.riasecProfiles[manualDomain];
    const selectedMajorObj = DATA.majors.find(m => m.id === manualMajor) || null;

    const domainButtonsHtml = domainKeys
      .map(key => {
        const p = DATA.riasecProfiles[key];
        const isActive = key === manualDomain;
        const label = isMn ? p.short_mn : p.short_en;
        return `
          <button type="button" class="manual-domain-btn ${isActive ? 'active' : ''}" onclick="selectManualDomain('${key}')">
            <span class="manual-domain-code">${key}</span>
            <strong>${escapeHtml(label)}</strong>
          </button>
        `;
      })
      .join('');

    const majorButtonsHtml = DATA.majors
      .map(m => {
        const isActive = m.id === manualMajor;
        return `
          <button type="button" class="manual-major-btn ${isActive ? 'active' : ''}" onclick="selectManualMajor('${escapeHtml(m.id)}')">
            ${escapeHtml(isMn ? m.name_mn : m.name_en)}
          </button>
        `;
      })
      .join('');

    const majorResultHtml = selectedMajorObj
      ? `
        <div style="margin-top:14px; padding-top:14px; border-top:1px solid #cbd5e1;">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:8px;">
            <strong style="color:#0b2447; font-size:15px;">🎓 ${escapeHtml(isMn ? selectedMajorObj.name_mn : selectedMajorObj.name_en)}</strong>
            <span class="b-green num-tabular">💰 ${escapeHtml(selectedMajorObj.sal)}</span>
          </div>
          <p style="font-size:13px; margin-bottom:4px;"><strong>📘 ${isMn ? 'Суурь (70%):' : 'Core (70%):'}</strong> ${escapeHtml(isMn ? selectedMajorObj.core_mn : selectedMajorObj.core_en)} · <strong>${isMn ? 'Дагалдах (30%):' : 'Secondary (30%):'}</strong> ${escapeHtml(isMn ? selectedMajorObj.sec_mn : selectedMajorObj.sec_en)}</p>
          <p style="font-size:12.5px; color:#15803d; font-weight:700;">🏛️ ${escapeHtml(isMn ? selectedMajorObj.unis_mn : selectedMajorObj.unis_en)}</p>
        </div>
      `
      : '';

    box.innerHTML = `
      <div class="riasec-top">
        <span class="riasec-badge">${isMn ? 'ӨӨРӨӨ СОНГОХ ГОРИМ' : 'SELF-SELECTION MODE'}</span>
        <button type="button" class="btn-secondary-sm" onclick="setCareerMode('test')">
          📝 ${isMn ? 'Тест өгөх горим руу' : 'Switch to Test'}
        </button>
      </div>

      <div class="manual-section-label">${isMn ? '1. Сонирхох чиглэлээ сонгоно уу (RIASEC)' : '1. Pick Your Career Interest Domain (RIASEC)'}</div>
      <div class="manual-domain-grid">${domainButtonsHtml}</div>

      <div class="manual-section-label">${isMn ? '2. Эсвэл тодорхой мэргэжил шууд сонгох (сонголттой)' : '2. Or Pick a Specific Major Directly (Optional)'}</div>
      <div class="manual-majors-grid">${majorButtonsHtml}</div>

      <div class="manual-result-box">
        <strong style="color:#0b2447; font-size:15px; display:block; margin-bottom:6px;">
          ${escapeHtml(isMn ? selectedProfile.code_mn : selectedProfile.code_en)}
        </strong>
        <p style="font-size:13px; margin-bottom:5px;">
          <strong>🎓 ${isMn ? 'Чиглэлд хамаарах мэргэжил:' : 'Recommended Majors:'}</strong>
          ${escapeHtml(isMn ? selectedProfile.majors_mn : selectedProfile.majors_en)}
        </p>
        <p style="font-size:12.5px; color:#5a6577; margin-bottom:5px;">
          <strong>📝 ${isMn ? 'ЭЕШ шаардлага:' : 'EYESH Subjects:'}</strong>
          ${escapeHtml(isMn ? selectedProfile.eyesh_mn : selectedProfile.eyesh_en)}
        </p>
        <p style="font-size:12.5px; color:#15803d; font-weight:700;">
          🏛️ ${escapeHtml(selectedProfile.unis)}
        </p>
        ${majorResultHtml}
        <div style="display:flex; gap:10px; flex-wrap:wrap; margin-top:14px; padding-top:12px; border-top:1px solid #e2e8f0;">
          <button type="button" class="btn-primary-gold" style="padding:8px 16px; font-size:13px;" onclick="switchMainTab('universities')">
            ${isMn ? '🏛️ Их сургуулиуд үзэх →' : '🏛️ Browse Universities →'}
          </button>
          <button type="button" class="btn-secondary-sm" onclick="switchMainTab('majors')">
            ${isMn ? '📚 Хөтөлбөрийн хүснэгт харах' : '📚 View Programs Table'}
          </button>
        </div>
      </div>
    `;
  }

  window.setCareerMode = function (mode) {
    if (mode !== 'test' && mode !== 'manual') return;
    careerMode = mode;
    safeStorageSet(STORAGE_KEYS.careerMode, mode);

    const testBtn = document.getElementById('career-mode-test');
    const manualBtn = document.getElementById('career-mode-manual');
    const testBox = document.getElementById('riasecContainer');
    const manualBox = document.getElementById('manualCareerContainer');

    if (testBtn && manualBtn) {
      testBtn.classList.toggle('active', mode === 'test');
      testBtn.setAttribute('aria-selected', String(mode === 'test'));
      manualBtn.classList.toggle('active', mode === 'manual');
      manualBtn.setAttribute('aria-selected', String(mode === 'manual'));
    }

    if (testBox && manualBox) {
      testBox.hidden = mode !== 'test';
      manualBox.hidden = mode !== 'manual';
    }

    renderGetStarted();
  };

  window.selectManualDomain = function (domainKey) {
    if (!DATA.riasecProfiles[domainKey]) return;
    manualDomain = domainKey;
    safeStorageSet(STORAGE_KEYS.manualDomain, domainKey);
    renderManualCareer();
    renderGetStarted();
  };

  window.selectManualMajor = function (majorId) {
    manualMajor = manualMajor === majorId ? '' : majorId;
    safeStorageSet(STORAGE_KEYS.manualMajor, manualMajor);
    renderManualCareer();
    renderGetStarted();
  };

  window.applyScorePreset = function (coreVal, secVal) {
    document.getElementById('coreScore').value = coreVal;
    document.getElementById('secScore').value = secVal;
    window.calcEyesh();
  };

  window.switchMainTab = function (tabId, options = {}) {
    if (!VALID_MAIN_TABS.includes(tabId)) return;
    activeMainTab = tabId;
    safeStorageSet(STORAGE_KEYS.mainTab, tabId);

    if (!options.skipHash && window.location.hash !== '#' + tabId) {
      try {
        history.replaceState(null, '', '#' + tabId);
      } catch {
        // Ignore history errors in restricted contexts
      }
    }

    document.querySelectorAll('[data-main-tab]').forEach(btn => {
      const isMatch = btn.getAttribute('data-main-tab') === tabId;
      btn.classList.toggle('active', isMatch);
      btn.setAttribute('aria-selected', String(isMatch));
    });

    document.querySelectorAll('[data-nav-tab]').forEach(link => {
      link.classList.toggle('active-link', link.getAttribute('data-nav-tab') === tabId);
    });

    document.querySelectorAll('[data-tab-panel]').forEach(panel => {
      const isMatch = panel.getAttribute('data-tab-panel') === tabId;
      panel.hidden = !isMatch;
      panel.classList.toggle('active', isMatch);
    });

    if (!options.skipScroll) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  function renderGetStarted() {
    const container = document.getElementById('getStartedContent');
    if (!container) return;

    const t = DATA.i18n[currentLang];
    const isMn = currentLang === 'mn';
    const answeredCount = riasecAnswers.filter(v => typeof v === 'number').length;
    const quizDone = answeredCount === totalQuestions;

    let topCodeText = isMn ? 'Өгөөгүй' : 'Not started';
    if (careerMode === 'manual') {
      const mObj = DATA.majors.find(m => m.id === manualMajor);
      topCodeText = mObj
        ? (isMn ? mObj.name_mn : mObj.name_en)
        : (isMn ? `Сонгосон: ${manualDomain}` : `Picked: ${manualDomain}`);
    } else if (quizDone) {
      const scores = computeRiasecScores();
      const sorted = Object.entries(scores).sort((a, b) => b[1] - a[1]);
      topCodeText = `${sorted[0][0]}${sorted[1][0]}`;
    } else if (answeredCount > 0) {
      topCodeText = `${answeredCount} / ${totalQuestions}`;
    }

    const eyesh = getEyeshState();
    const eligibleCount = eyesh.valid
      ? DATA.universities.filter(u => eyesh.weighted >= u.threshold).length
      : 0;
    const gpaSummary = computeGpaSummary();

    const checkedDocsTotal = Object.values(docChecks).reduce(
      (sum, arr) => sum + (Array.isArray(arr) ? arr.length : 0),
      0
    );

    const step1Done = quizDone || careerMode === 'manual';
    const steps = [
      {
        num: isMn ? 'АЛХАМ 01' : 'STEP 01',
        done: step1Done,
        status: careerMode === 'manual'
          ? (isMn ? `✓ Өөрөө сонгосон (${manualDomain})` : `✓ Self-selected (${manualDomain})`)
          : (quizDone
            ? (isMn ? `✓ Дууссан (${topCodeText})` : `✓ Done (${topCodeText})`)
            : (isMn ? `${answeredCount}/${totalQuestions} асуулт` : `${answeredCount}/${totalQuestions} items`)),
        title: isMn ? 'Мэргэжлээ сонгох' : 'Choose Your Career Fit',
        desc: isMn
          ? '12 асуулттай Holland RIASEC тест өгөх эсвэл сонирхдог чиглэл, мэргэжлээ шууд өөрөө сонгоорой.'
          : 'Take the 12-item Holland RIASEC test or directly choose your career field and major yourself.',
        btn: isMn ? 'Тест / Өөрөө сонгох →' : 'Test / Self-Select →',
        tab: 'quiz'
      },
      {
        num: isMn ? 'АЛХАМ 02' : 'STEP 02',
        done: eyesh.valid,
        status: eyesh.valid ? `${eyesh.weighted} / 800` : (isMn ? 'Оруулна уу' : 'Enter score'),
        title: isMn ? 'ЭЕШ оноо шалгах' : 'Check EYESH Threshold',
        desc: isMn
          ? 'Суурь (70%) болон дагалдах (30%) хичээлийн оноогоо оруулж нийт жигнэсэн оноогоо БҮТ-ийн жишгээр бодуулна уу.'
          : 'Enter your Core (70%) and Secondary (30%) EYESH scores to compute your weighted eligibility score.',
        btn: isMn ? 'Оноо тооцоолох →' : 'Open Calculator →',
        tab: 'home'
      },
      {
        num: isMn ? 'АЛХАМ 03' : 'STEP 03',
        done: compareIds.length > 0,
        status: isMn
          ? `Тэнцэх: ${eligibleCount} · Харьцуулсан: ${compareIds.length}`
          : `Eligible: ${eligibleCount} · Compared: ${compareIds.length}`,
        title: isMn ? 'Их сургуулиа шүүх' : 'Shortlist Universities',
        desc: isMn
          ? 'Өөрийн оноонд тэнцэх улсын, хувийн, хамтарсан болон гадаадын 18 их сургуулиас сонгож харьцуулаарай.'
          : 'Filter eligible domestic and international universities by score, tuition, and compare up to 3 side-by-side.',
        btn: isMn ? 'Сургуулиуд үзэх →' : 'Browse Universities →',
        tab: 'universities'
      },
      {
        num: isMn ? 'АЛХАМ 04' : 'STEP 04',
        done: checkedDocsTotal > 0,
        status: isMn ? `${checkedDocsTotal} бичиг баримт бэлэн` : `${checkedDocsTotal} docs ready`,
        title: isMn ? 'Тэтгэлэгт бэлдэх' : 'Prepare Scholarships',
        desc: isMn
          ? 'Илгээлт-2100, БЗС, MEXT, GKS, Fulbright зэрэг 8 тэтгэлгийн алхам алхмаар заавар ба чек-листийг ашиглаарай.'
          : 'Follow step-by-step timelines and check off required documents across 8 domestic & global scholarships.',
        btn: isMn ? 'Заавар нээх →' : 'Open Guides →',
        tab: 'guides'
      }
    ];

    const goals = [
      {
        title: isMn ? '🧭 Ямар мэргэжил сонгохоо шийдээгүй' : '🧭 Still deciding on a major',
        sub: isMn ? 'RIASEC сорил өгч тохирох чиглэлээ олох' : 'Take the RIASEC test to find best-fit majors',
        action: "switchMainTab('quiz')"
      },
      {
        title: isMn ? '🎓 100% тэтгэлэгт өргөдөл гаргах' : '🎓 Applying for 100% scholarships',
        sub: isMn ? 'Илгээлт-2100, MEXT, GKS, Fulbright заавар харах' : 'View Ilgeelt-2100, MEXT, GKS & Fulbright guides',
        action: "switchMainTab('guides')"
      },
      {
        title: isMn ? '📚 Эрэлттэй мэргэжил ба цалин харах' : '📚 Compare majors & starting salaries',
        sub: isMn ? 'Гол хичээлүүд ба зах зээлийн цалингийн хүснэгт' : 'Check required EYESH subjects & salary ranges',
        action: "switchMainTab('majors')"
      },
      {
        title: isMn ? '🧮 Голч дүн (GPA) бодох' : '🧮 Calculate GPA & 100% score',
        sub: isMn ? '4.0 голч ба тэтгэлгийн шаардлага шалгах' : 'Compute 4.0 GPA & check scholarship benchmarks',
        action: "switchMainTab('gpa')"
      },
      {
        title: isMn ? '🌐 IELTS / SAT → ЭЕШ дүйцүүлэх' : '🌐 Convert IELTS / SAT to EYESH',
        sub: isMn ? 'Хэдэн оноо болохыг шалгаж БҮТ-ийн заавар үзэх' : 'Check EYESH score equivalency & EEC guide',
        action: "switchMainTab('equivalency')"
      }
    ];

    container.innerHTML = `
      <div class="gs-hero">
        <div>
          <div class="hero-kicker">${escapeHtml(t.gs_kicker)}</div>
          <h1>${t.gs_title}</h1>
          <p>${escapeHtml(t.gs_desc)}</p>
          <div class="hero-cta-row">
            <button type="button" class="btn-primary-gold" onclick="switchMainTab('quiz')">${escapeHtml(t.gs_primary_cta)}</button>
            <button type="button" class="btn-outline-white" onclick="switchMainTab('home')">${escapeHtml(t.gs_secondary_cta)}</button>
          </div>
        </div>

        <div class="gs-progress-panel">
          <h3>${isMn ? '📋 Таны Бэлтгэлийн Явц' : '📋 Your Readiness Summary'}</h3>
          <div class="gs-stat-row">
            <span>${isMn ? 'RIASEC Мэргэжлийн тест' : 'RIASEC Career Test'}</span>
            <strong>${escapeHtml(topCodeText)}</strong>
          </div>
          <div class="gs-stat-row">
            <span>${isMn ? 'Жигнэсэн ЭЕШ оноо' : 'Weighted EYESH Score'}</span>
            <strong>${eyesh.valid ? `${eyesh.weighted} / 800` : '—'}</strong>
          </div>
          <div class="gs-stat-row">
            <span>${isMn ? 'Тооцоолсон голч (GPA)' : 'Calculated GPA'}</span>
            <strong>${gpaSummary.effectiveGpa !== null ? `${gpaSummary.effectiveGpa.toFixed(2)} / 4.00` : '—'}</strong>
          </div>
          <div class="gs-stat-row">
            <span>${isMn ? 'Тэнцэх их сургууль' : 'Eligible Universities'}</span>
            <strong>${eligibleCount} / ${DATA.universities.length}</strong>
          </div>
          <div class="gs-stat-row">
            <span>${isMn ? 'Тэмдэглэсэн бичиг баримт' : 'Checklist Docs Ready'}</span>
            <strong>${checkedDocsTotal}</strong>
          </div>
        </div>
      </div>

      <div class="section-block">
        <div class="sec-header">
          <h2>${escapeHtml(t.gs_roadmap_title)}</h2>
          <span>${escapeHtml(t.gs_roadmap_tag)}</span>
        </div>
        <div class="gs-roadmap-grid">
          ${steps
            .map(
              s => `
            <div class="gs-step-card ${s.done ? 'done' : ''}">
              <div>
                <div class="gs-step-head">
                  <span class="gs-step-num">${escapeHtml(s.num)}</span>
                  <span class="gs-step-status ${s.done ? 'done' : ''}">${escapeHtml(s.status)}</span>
                </div>
                <h3>${escapeHtml(s.title)}</h3>
                <p>${escapeHtml(s.desc)}</p>
              </div>
              <button type="button" class="btn-secondary-sm" style="width:100%; padding:9px 12px;" onclick="switchMainTab('${s.tab}')">
                ${escapeHtml(s.btn)}
              </button>
            </div>
          `
            )
            .join('')}
        </div>
      </div>

      <div class="section-block" style="margin-bottom:0;">
        <div class="sec-header">
          <h2>${escapeHtml(t.gs_goals_title)}</h2>
          <span>${escapeHtml(t.gs_goals_sub)}</span>
        </div>
        <div class="gs-goals-grid">
          ${goals
            .map(
              g => `
            <button type="button" class="gs-goal-btn" onclick="${g.action}">
              <div>
                <strong>${escapeHtml(g.title)}</strong>
                <span>${escapeHtml(g.sub)}</span>
              </div>
              <span class="gs-goal-arrow" aria-hidden="true">→</span>
            </button>
          `
            )
            .join('')}
        </div>
      </div>
    `;
  }

  window.filterAndJumpEligible = function () {
    window.calcEyesh();
    window.setUniFilter('eligible');
    window.switchMainTab('universities');
  };

  function renderUniScoreBanner(eyesh) {
    const banner = document.getElementById('uniScoreBanner');
    if (!banner) return;
    const t = DATA.i18n[currentLang];
    if (!eyesh.valid) {
      banner.innerHTML = `
        <span style="color:#b91c1c; font-weight:700;">${
          currentLang === 'mn'
            ? 'ЭЕШ-ын оноо 200–800 хооронд тохируулаагүй байна.'
            : 'EYESH score is not set between 200 and 800.'
        }</span>
        <button type="button" class="btn-secondary-sm" onclick="switchMainTab('home')">${escapeHtml(t.uni_score_edit)}</button>
      `;
      return;
    }

    const passedCount = DATA.universities.filter(u => eyesh.weighted >= u.threshold).length;
    banner.innerHTML = `
      <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
        <span style="color:#64748b; font-weight:700;">📊 ${escapeHtml(t.uni_score_status)}</span>
        <strong class="num-tabular" style="color:#0b2447; font-size:16px;">${eyesh.weighted} / 800</strong>
        <span class="b-green">${
          currentLang === 'mn'
            ? `Тэнцэх: ${passedCount} / ${DATA.universities.length}`
            : `Eligible: ${passedCount} / ${DATA.universities.length}`
        }</span>
      </div>
      <button type="button" class="btn-secondary-sm" onclick="switchMainTab('home')">← ${escapeHtml(t.uni_score_edit)}</button>
    `;
  }

  window.calcEyesh = function () {
    const state = getEyeshState();
    safeStorageSet(STORAGE_KEYS.core, document.getElementById('coreScore').value);
    safeStorageSet(STORAGE_KEYS.sec, document.getElementById('secScore').value);

    renderUniScoreBanner(state);
    renderGetStarted();

    const out = document.getElementById('eyeshResult');
    if (!state.valid) {
      out.innerHTML = `<span style="color:#b91c1c; font-size:12px; font-weight:700;">${
        currentLang === 'mn'
          ? 'Суурь ба дагалдах оноо 200–800 хооронд бүхэл тоо байх ёстой.'
          : 'Core and secondary scores must be integers between 200 and 800.'
      }</span>`;
      renderUniFilters();
      renderUniversities();
      return;
    }

    const passed = DATA.universities.filter(u => state.weighted >= u.threshold);
    const minThreshold = Math.min(...DATA.universities.map(u => u.threshold));
    const names = passed
      .map(u => escapeHtml(currentLang === 'mn' ? u.short_mn : u.short_en))
      .join(', ');
    const barPct = Math.max(0, Math.min(100, Math.round(((state.weighted - 200) / 600) * 100)));

    out.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:baseline;">
        <span style="font-size:11px; color:#64748b; font-weight:700;">${currentLang === 'mn' ? 'ЖИГНЭСЭН ОНОО' : 'WEIGHTED SCORE'}</span>
        <span class="num-tabular" style="font-size:22px; font-weight:800; color:#0b2447;">${state.weighted} <span style="font-size:13px; color:#64748b;">/ 800</span></span>
      </div>
      <div class="score-bar-track"><div class="score-bar-fill" style="width:${barPct}%"></div></div>
      <div style="font-size:12px; font-weight:700; color:${passed.length ? '#15803d' : '#b91c1c'};">
        ${currentLang === 'mn'
          ? (passed.length ? `Тэнцэх боломжтой (${passed.length}): ${names}` : `Их дээд сургуульд ${minThreshold}+ оноо шаардлагатай`)
          : (passed.length ? `Eligible (${passed.length}): ${names}` : `${minThreshold}+ required for universities`)}
      </div>
    `;

    renderUniFilters();
    renderUniversities();
  };

  function renderGuides() {
    const t = DATA.i18n[currentLang];
    const allKeys = Object.keys(DATA.guides);
    const counts = {
      all: allKeys.length,
      domestic: allKeys.filter(k => DATA.guides[k].category === 'domestic').length,
      intl: allKeys.filter(k => DATA.guides[k].category === 'intl').length
    };

    const filterBtns = [
      { id: 'all', label: `${t.g_all} (${counts.all})` },
      { id: 'domestic', label: `${t.g_domestic} (${counts.domestic})` },
      { id: 'intl', label: `${t.g_intl} (${counts.intl})` }
    ];
    document.getElementById('guideFilters').innerHTML = filterBtns
      .map(
        f => `
        <button type="button" class="filter-btn ${guideFilter === f.id ? 'active' : ''}" onclick="setGuideFilter('${f.id}')">
          ${escapeHtml(f.label)}
        </button>
      `
      )
      .join('');

    const visibleKeys = allKeys.filter(k => guideFilter === 'all' || DATA.guides[k].category === guideFilter);
    if (!visibleKeys.includes(activeGuide) && visibleKeys.length > 0) {
      activeGuide = visibleKeys[0];
      safeStorageSet(STORAGE_KEYS.guide, activeGuide);
    }

    const tabsEl = document.getElementById('guideTabs');
    tabsEl.innerHTML = visibleKeys
      .map(k => {
        const isActive = k === activeGuide;
        const label = currentLang === 'mn' ? DATA.guides[k].tab_mn : DATA.guides[k].tab_en;
        return `
          <button type="button" role="tab" aria-selected="${isActive}" class="tab-btn ${isActive ? 'active' : ''}" onclick="selectGuide('${k}')">
            ${escapeHtml(label)}
          </button>
        `;
      })
      .join('');

    const g = DATA.guides[activeGuide];
    const steps = currentLang === 'mn' ? g.steps_mn : g.steps_en;
    const docs = currentLang === 'mn' ? g.docs_mn : g.docs_en;
    const badge = currentLang === 'mn' ? g.badge_mn : g.badge_en;
    const tip = currentLang === 'mn' ? g.tip_mn : g.tip_en;
    const checkedArr = Array.isArray(docChecks[activeGuide]) ? docChecks[activeGuide] : [];
    const doneCount = docs.filter((_, idx) => checkedArr.includes(idx)).length;

    document.getElementById('guidePanel').innerHTML = `
      <div class="guide-header-row">
        <div>
          <span class="b-gold" style="margin-bottom:8px; display:inline-block;">${escapeHtml(badge)}</span>
          <h3 style="font-family:'Merriweather',serif; color:#0b2447; font-size:19px;">
            ${escapeHtml(currentLang === 'mn' ? g.title_mn : g.title_en)}
          </h3>
        </div>
        <a href="${escapeHtml(g.url)}" target="_blank" rel="noopener noreferrer" class="doc-portal-cta">
          ${escapeHtml(currentLang === 'mn' ? g.url_mn : g.url_en)}
        </a>
      </div>

      <div class="guide-summary-grid">
        <div class="summary-tile">
          <span>👤 ${currentLang === 'mn' ? 'Хэн хамрагдах вэ?' : 'Who Can Apply'}</span>
          <strong>${escapeHtml(currentLang === 'mn' ? g.summary.who_mn : g.summary.who_en)}</strong>
        </div>
        <div class="summary-tile">
          <span>💰 ${currentLang === 'mn' ? 'Юуг даах вэ?' : 'What It Covers'}</span>
          <strong>${escapeHtml(currentLang === 'mn' ? g.summary.covers_mn : g.summary.covers_en)}</strong>
        </div>
        <div class="summary-tile">
          <span>📅 ${currentLang === 'mn' ? 'Хэзээ бүртгэх вэ?' : 'Timeline / Deadline'}</span>
          <strong>${escapeHtml(currentLang === 'mn' ? g.summary.when_mn : g.summary.when_en)}</strong>
        </div>
        <div class="summary-tile">
          <span>🗣️ ${currentLang === 'mn' ? 'Хэлний шаардлага' : 'Language Requirement'}</span>
          <strong>${escapeHtml(currentLang === 'mn' ? g.summary.lang_mn : g.summary.lang_en)}</strong>
        </div>
      </div>

      <div class="step-list">
        ${steps
          .map(
            (s, idx) => `
          <div class="step-item">
            <div class="step-head-row">
              <span class="step-tag">${currentLang === 'mn' ? `АЛХАМ 0${idx + 1}` : `STEP 0${idx + 1}`}</span>
              ${s.time ? `<span class="step-time">${escapeHtml(s.time)}</span>` : ''}
            </div>
            <h4>${escapeHtml(s.t)}</h4>
            <p>${escapeHtml(s.d)}</p>
          </div>
        `
          )
          .join('')}
      </div>

      <div class="doc-checklist">
        <div class="doc-checklist-head">
          <strong style="color:#0b2447;">📂 ${currentLang === 'mn' ? 'Бүрдүүлэх бичиг баримтын чек-лист (дарж тэмдэглэнэ үү):' : 'Required Documents Checklist (click to check off):'}</strong>
          <span class="doc-progress-pill">${doneCount} / ${docs.length} ${currentLang === 'mn' ? 'бэлэн' : 'ready'}</span>
        </div>
        <ul class="doc-check-list">
          ${docs
            .map((d, idx) => {
              const isChecked = checkedArr.includes(idx);
              return `
                <li>
                  <label class="doc-check-label ${isChecked ? 'checked' : ''}">
                    <input type="checkbox" ${isChecked ? 'checked' : ''} onchange="toggleDocCheck('${activeGuide}', ${idx})">
                    <span>${escapeHtml(d)}</span>
                  </label>
                </li>
              `;
            })
            .join('')}
        </ul>
      </div>

      ${tip ? `<div class="guide-tip-box"><strong>💡 ${currentLang === 'mn' ? 'Анхаарах чухал зөвлөгөө:' : 'Pro Tip:'}</strong> ${escapeHtml(tip)}</div>` : ''}
    `;
  }

  window.setGuideFilter = function (filter) {
    guideFilter = filter;
    safeStorageSet(STORAGE_KEYS.guideFilter, filter);
    renderGuides();
  };

  window.toggleDocCheck = function (guideKey, idx) {
    const arr = Array.isArray(docChecks[guideKey]) ? [...docChecks[guideKey]] : [];
    const pos = arr.indexOf(idx);
    if (pos !== -1) arr.splice(pos, 1);
    else arr.push(idx);
    docChecks[guideKey] = arr;
    safeStorageSet(STORAGE_KEYS.docChecks, JSON.stringify(docChecks));
    renderGuides();
    renderGetStarted();
  };

  window.selectGuide = function (k) {
    if (!DATA.guides[k]) return;
    activeGuide = k;
    safeStorageSet(STORAGE_KEYS.guide, k);
    renderGuides();
  };

  window.setUniFilter = function (filter) {
    uniFilter = filter;
    safeStorageSet(STORAGE_KEYS.uniFilter, filter);
    renderUniFilters();
    renderUniversities();
  };

  window.setUniSort = function (sortMode) {
    uniSort = sortMode;
    safeStorageSet(STORAGE_KEYS.uniSort, sortMode);
    renderUniversities();
  };

  function renderUniFilters() {
    const t = DATA.i18n[currentLang];
    const eyesh = getEyeshState();
    const counts = {
      all: DATA.universities.length,
      eligible: eyesh.valid ? DATA.universities.filter(u => eyesh.weighted >= u.threshold).length : 0,
      public: DATA.universities.filter(u => getUniCardCategory(u) === 'public').length,
      private: DATA.universities.filter(u => {
        const cat = getUniCardCategory(u);
        return cat === 'private' || cat === 'joint';
      }).length,
      intl: DATA.universities.filter(u => u.category === 'intl').length
    };

    const filters = [
      { id: 'all', label: `${t.f_all} (${counts.all})` },
      { id: 'eligible', label: `${t.f_eligible} (${counts.eligible})` },
      { id: 'public', label: `${t.f_public} (${counts.public})` },
      { id: 'private', label: `${t.f_private} (${counts.private})` },
      { id: 'intl', label: `${t.f_intl} (${counts.intl})` }
    ];
    document.getElementById('uniFilters').innerHTML = filters
      .map(
        f => `
        <button type="button" class="filter-btn ${uniFilter === f.id ? 'active' : ''}" onclick="setUniFilter('${f.id}')">
          ${escapeHtml(f.label)}
        </button>
      `
      )
      .join('');

    const sortSelect = document.getElementById('uniSortSelect');
    if (sortSelect) sortSelect.value = uniSort;
  }

  function renderUniversities() {
    const eyesh = getEyeshState();
    const minThreshold = Math.min(...DATA.universities.map(u => u.threshold));
    let list = DATA.universities.filter(u => {
      const cat = getUniCardCategory(u);
      if (uniFilter === 'public') return cat === 'public';
      if (uniFilter === 'private') return cat === 'private' || cat === 'joint';
      if (uniFilter === 'intl') return cat === 'intl';
      if (uniFilter === 'eligible') return eyesh.valid && eyesh.weighted >= u.threshold;
      return true;
    });

    if (uniSort === 'asc') {
      list = [...list].sort((a, b) => a.threshold - b.threshold);
    } else if (uniSort === 'desc') {
      list = [...list].sort((a, b) => b.threshold - a.threshold);
    } else if (uniSort === 'name') {
      list = [...list].sort((a, b) => {
        const na = currentLang === 'mn' ? a.name_mn : a.name_en;
        const nb = currentLang === 'mn' ? b.name_mn : b.name_en;
        return na.localeCompare(nb);
      });
    }

    const grid = document.getElementById('uniGrid');
    if (list.length === 0) {
      grid.innerHTML = `<div style="grid-column:1/-1; background:#fff; border:1px solid var(--border); padding:20px; border-radius:10px; font-size:13.5px; color:#64748b;">
        ${currentLang === 'mn'
          ? `Таны оруулсан ЭЕШ-ын оноонд одоогоор тэнцэх их сургууль олдсонгүй (${minThreshold}+ оноо шаардлагатай).`
          : `No universities match your current EYESH score yet (minimum ${minThreshold} required).`}
      </div>`;
      return;
    }

    grid.innerHTML = list
      .map(u => {
        const cat = getUniCardCategory(u);
        const isCompared = compareIds.includes(u.id);
        let matchBadge = '';
        if (eyesh.valid) {
          const diff = eyesh.weighted - u.threshold;
          if (diff >= 0) {
            matchBadge = `<span class="b-green">✅ ${
              currentLang === 'mn' ? `Оноо хүрнэ (+${diff})` : `Eligible (+${diff})`
            }</span>`;
          } else {
            matchBadge = `<span class="b-red">❌ ${
              currentLang === 'mn' ? `${Math.abs(diff)} оноо дутуу` : `${Math.abs(diff)} pts short`
            }</span>`;
          }
        }

        const shortCode = currentLang === 'mn' ? u.short_mn : u.short_en;
        const typeLabel = currentLang === 'mn' ? u.type_mn : u.type_en;

        return `
          <article class="u-card" id="uni-${escapeHtml(u.id)}" data-cat="${cat}">
            <div>
              <div class="u-card-top">
                <span class="u-code-pill">${escapeHtml(shortCode)}</span>
                ${typeLabel ? `<span class="b-gold">${escapeHtml(typeLabel)}</span>` : ''}
              </div>
              <h3>${escapeHtml(currentLang === 'mn' ? u.name_mn : u.name_en)}</h3>
              <div class="u-loc">📍 ${escapeHtml(currentLang === 'mn' ? u.loc_mn : u.loc_en)}</div>
              <div class="u-badges">
                <span class="b-navy">📊 ${currentLang === 'mn' ? 'Босго' : 'Min'}: ${u.threshold}+</span>
                ${matchBadge}
                <span class="b-green">💳 ${escapeHtml(currentLang === 'mn' ? u.tuition_mn : u.tuition_en)}</span>
              </div>
              <p class="u-prog">${escapeHtml(currentLang === 'mn' ? u.prog_mn : u.prog_en)}</p>
            </div>
            <div class="u-card-actions">
              <div class="u-btn-group">
                <button type="button" class="u-action-btn" onclick="openUniModal('${escapeHtml(u.id)}')">
                  ${currentLang === 'mn' ? 'Дэлгэрэнгүй' : 'Details'}
                </button>
                <button type="button" class="u-action-btn ${isCompared ? 'active' : ''}" onclick="toggleCompare('${escapeHtml(u.id)}')">
                  ${isCompared
                    ? (currentLang === 'mn' ? '✓ Сонгосон' : '✓ Added')
                    : (currentLang === 'mn' ? '+ Харьцуулах' : '+ Compare')}
                </button>
              </div>
              <a href="${escapeHtml(u.url)}" target="_blank" rel="noopener noreferrer" class="u-link">
                ${currentLang === 'mn' ? 'Сайт ↗' : 'Portal ↗'}
              </a>
            </div>
          </article>
        `;
      })
      .join('');
  }

  function renderCompareTray() {
    const tray = document.getElementById('compareTray');
    const chips = document.getElementById('compareChips');
    if (compareIds.length === 0) {
      tray.classList.remove('open');
      chips.innerHTML = '';
      return;
    }

    tray.classList.add('open');
    const title = DATA.i18n[currentLang].compare_title;
    const chipHtml = compareIds
      .map(id => {
        const u = DATA.universities.find(item => item.id === id);
        if (!u) return '';
        const label = currentLang === 'mn' ? u.short_mn : u.short_en;
        return `
          <span class="compare-chip">
            ${escapeHtml(label)}
            <button type="button" onclick="toggleCompare('${escapeHtml(u.id)}')" aria-label="Remove ${escapeHtml(label)}">✕</button>
          </span>
        `;
      })
      .join('');

    chips.innerHTML = `<span style="font-size:12px; color:#cbd5e1; font-weight:700;">${escapeHtml(title)} (${compareIds.length}/3):</span> ${chipHtml}`;
  }

  window.toggleCompare = function (id) {
    const idx = compareIds.indexOf(id);
    if (idx !== -1) {
      compareIds.splice(idx, 1);
    } else {
      if (compareIds.length >= 3) {
        alert(DATA.i18n[currentLang].compare_max);
        return;
      }
      compareIds.push(id);
    }
    safeStorageSet(STORAGE_KEYS.compare, JSON.stringify(compareIds));
    renderCompareTray();
    renderUniversities();
    renderGetStarted();
  };

  window.clearCompare = function () {
    compareIds = [];
    safeStorageSet(STORAGE_KEYS.compare, JSON.stringify(compareIds));
    renderCompareTray();
    renderUniversities();
    renderGetStarted();
  };

  let lastModalOpener = null;

  function showModal(title, subtitle, bodyHtml) {
    lastModalOpener = document.activeElement;
    document.getElementById('modalTitle').textContent = title;
    document.getElementById('modalSubtitle').textContent = subtitle;
    document.getElementById('modalBody').innerHTML = bodyHtml;
    document.getElementById('modalBackdrop').classList.add('open');
    document.body.style.overflow = 'hidden';
    document.getElementById('modalCloseBtn').focus();
  }

  window.closeModal = function () {
    document.getElementById('modalBackdrop').classList.remove('open');
    document.body.style.overflow = '';
    if (lastModalOpener && typeof lastModalOpener.focus === 'function') {
      lastModalOpener.focus();
    }
  };

  window.handleBackdropClick = function (e) {
    if (e.target && e.target.id === 'modalBackdrop') {
      window.closeModal();
    }
  };

  window.openUniModal = function (id) {
    const u = DATA.universities.find(item => item.id === id);
    if (!u) return;

    const eyesh = getEyeshState();
    const name = currentLang === 'mn' ? u.name_mn : u.name_en;
    const loc = currentLang === 'mn' ? u.loc_mn : u.loc_en;
    const typeLabel = currentLang === 'mn' ? u.type_mn : u.type_en;
    const tuition = currentLang === 'mn' ? u.tuition_mn : u.tuition_en;
    const progText = currentLang === 'mn' ? u.prog_mn : u.prog_en;
    const progs = progText.split(',').map(s => s.trim()).filter(Boolean);

    let scoreText = currentLang === 'mn' ? 'Тооцоологдоогүй' : 'Not entered';
    let scoreColor = '#0b2447';
    if (eyesh.valid) {
      const diff = eyesh.weighted - u.threshold;
      if (diff >= 0) {
        scoreText = currentLang === 'mn' ? `✅ Тэнцэнэ (+${diff} оноо)` : `✅ Eligible (+${diff} pts)`;
        scoreColor = '#15803d';
      } else {
        scoreText = currentLang === 'mn' ? `❌ ${Math.abs(diff)} оноо дутуу` : `❌ ${Math.abs(diff)} pts short`;
        scoreColor = '#b91c1c';
      }
    }

    const bodyHtml = `
      <div class="modal-meta-grid">
        <div class="modal-meta-card">
          <span>${currentLang === 'mn' ? 'Төрөл' : 'Institution Type'}</span>
          <strong>${escapeHtml(typeLabel || '')}</strong>
        </div>
        <div class="modal-meta-card">
          <span>${currentLang === 'mn' ? 'Жишиг ЭЕШ босго' : 'Reference Min EYESH'}</span>
          <strong class="num-tabular">${u.threshold}+</strong>
        </div>
        <div class="modal-meta-card">
          <span>${currentLang === 'mn' ? 'Таны онооны төлөв' : 'Your Score Status'}</span>
          <strong style="color:${scoreColor};">${escapeHtml(scoreText)}</strong>
        </div>
        <div class="modal-meta-card">
          <span>${currentLang === 'mn' ? 'Төлбөр / Тэтгэлэг' : 'Tuition / Funding'}</span>
          <strong>${escapeHtml(tuition)}</strong>
        </div>
      </div>
      <div style="margin-bottom:18px;">
        <strong style="font-size:13px; color:#0b2447; text-transform:uppercase;">
          ${currentLang === 'mn' ? '🎓 Гол чиглэл ба хөтөлбөрүүд' : '🎓 Key Programs & Fields'}
        </strong>
        <div class="pill-list">
          ${progs.map(p => `<span class="prog-pill">${escapeHtml(p)}</span>`).join('')}
        </div>
      </div>
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px; padding-top:14px; border-top:1px solid #e2e8f0;">
        <button type="button" class="btn-secondary-sm" onclick="toggleCompare('${escapeHtml(u.id)}'); openUniModal('${escapeHtml(u.id)}')">
          ${compareIds.includes(u.id)
            ? (currentLang === 'mn' ? '✓ Харьцуулалтад орсон (Хасах)' : '✓ In Comparison (Remove)')
            : (currentLang === 'mn' ? '+ Харьцуулалтад нэмэх' : '+ Add to Compare')}
        </button>
        <a href="${escapeHtml(u.url)}" target="_blank" rel="noopener noreferrer" class="doc-portal-cta">
          ${currentLang === 'mn' ? 'Албан ёсны элсэлтийн портал руу ↗' : 'Visit Official Admission Portal ↗'}
        </a>
      </div>
    `;

    showModal(name, `📍 ${loc}`, bodyHtml);
  };

  window.openCompareModal = function () {
    const items = compareIds.map(id => DATA.universities.find(u => u.id === id)).filter(Boolean);
    if (items.length === 0) return;

    const eyesh = getEyeshState();
    const colHeaders = items
      .map(u => `<td style="font-weight:800; color:#0b2447;">${escapeHtml(currentLang === 'mn' ? u.name_mn : u.name_en)}</td>`)
      .join('');

    const rows = [
      {
        label: currentLang === 'mn' ? 'Төрөл' : 'Type',
        cells: items.map(u => escapeHtml(currentLang === 'mn' ? u.type_mn : u.type_en))
      },
      {
        label: currentLang === 'mn' ? 'Байршил' : 'Location',
        cells: items.map(u => escapeHtml(currentLang === 'mn' ? u.loc_mn : u.loc_en))
      },
      {
        label: currentLang === 'mn' ? 'Жишиг босго' : 'Min EYESH',
        cells: items.map(u => `<strong class="num-tabular">${u.threshold}+</strong>`)
      },
      {
        label: currentLang === 'mn' ? 'Таны оноотой зөрүү' : 'Your Score Match',
        cells: items.map(u => {
          if (!eyesh.valid) return '—';
          const diff = eyesh.weighted - u.threshold;
          return diff >= 0
            ? `<span class="b-green">✅ +${diff}</span>`
            : `<span class="b-red">❌ -${Math.abs(diff)}</span>`;
        })
      },
      {
        label: currentLang === 'mn' ? 'Төлбөр' : 'Tuition',
        cells: items.map(u => escapeHtml(currentLang === 'mn' ? u.tuition_mn : u.tuition_en))
      },
      {
        label: currentLang === 'mn' ? 'Хөтөлбөрүүд' : 'Programs',
        cells: items.map(u => escapeHtml(currentLang === 'mn' ? u.prog_mn : u.prog_en))
      },
      {
        label: currentLang === 'mn' ? 'Элсэлтийн сайт' : 'Portal',
        cells: items.map(
          u => `<a href="${escapeHtml(u.url)}" target="_blank" rel="noopener noreferrer" class="u-link">${currentLang === 'mn' ? 'Нээх ↗' : 'Open ↗'}</a>`
        )
      }
    ];

    const tableHtml = `
      <div class="table-wrap" style="margin-bottom:0;">
        <table class="compare-table">
          <thead>
            <tr>
              <th>${currentLang === 'mn' ? 'Үзүүлэлт' : 'Metric'}</th>
              ${colHeaders}
            </tr>
          </thead>
          <tbody>
            ${rows
              .map(
                r => `
              <tr>
                <th>${escapeHtml(r.label)}</th>
                ${r.cells.map(c => `<td>${c}</td>`).join('')}
              </tr>
            `
              )
              .join('')}
          </tbody>
        </table>
      </div>
    `;

    showModal(
      currentLang === 'mn' ? '⚖️ Их Сургуулиудын Харьцуулалт' : '⚖️ University Side-by-Side Comparison',
      currentLang === 'mn' ? `Сонгосон ${items.length} сургуулийн үндсэн үзүүлэлт` : `Comparing ${items.length} selected universities`,
      tableHtml
    );
  };

  function renderMajors() {
    document.getElementById('majorsBody').innerHTML = DATA.majors
      .map(
        m => `
      <tr id="major-${escapeHtml(m.id)}">
        <td><strong>${escapeHtml(currentLang === 'mn' ? m.name_mn : m.name_en)}</strong></td>
        <td>${escapeHtml(currentLang === 'mn' ? m.core_mn : m.core_en)}</td>
        <td>${escapeHtml(currentLang === 'mn' ? m.sec_mn : m.sec_en)}</td>
        <td>${escapeHtml(currentLang === 'mn' ? m.unis_mn : m.unis_en)}</td>
        <td><span class="b-green num-tabular">${escapeHtml(m.sal)}</span></td>
      </tr>
    `
      )
      .join('');
  }

  function pulseTarget(elId) {
    const el = document.getElementById(elId);
    if (!el) return;
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    el.classList.remove('highlight-pulse');
    void el.offsetWidth;
    el.classList.add('highlight-pulse');
    setTimeout(() => el.classList.remove('highlight-pulse'), 2200);
  }

  window.jumpToUni = function (id) {
    if (uniFilter !== 'all') {
      uniFilter = 'all';
      safeStorageSet(STORAGE_KEYS.uniFilter, 'all');
      renderUniFilters();
      renderUniversities();
    }
    window.switchMainTab('universities', { skipScroll: true });
    pulseTarget('uni-' + id);
  };

  window.jumpToMajor = function (id) {
    window.switchMainTab('majors', { skipScroll: true });
    pulseTarget('major-' + id);
  };

  window.jumpToGuide = function (k) {
    if (guideFilter !== 'all') {
      guideFilter = 'all';
      safeStorageSet(STORAGE_KEYS.guideFilter, 'all');
    }
    window.selectGuide(k);
    window.switchMainTab('guides');
  };

  window.clearSearch = function () {
    const input = document.getElementById('searchInput');
    input.value = '';
    window.handleSearch();
    input.focus();
  };

  window.handleSearch = function () {
    const input = document.getElementById('searchInput');
    const clearBtn = document.getElementById('searchClearBtn');
    const q = input.value.trim().toLowerCase();
    const box = document.getElementById('searchResults');

    clearBtn.classList.toggle('visible', q.length > 0);
    if (!q) {
      box.innerHTML = '';
      return;
    }

    const hits = [];

    DATA.universities.forEach(u => {
      const name = currentLang === 'mn' ? u.name_mn : u.name_en;
      const prog = currentLang === 'mn' ? u.prog_mn : u.prog_en;
      const haystack = `${u.name_mn} ${u.name_en} ${u.prog_mn} ${u.prog_en} ${u.short_mn} ${u.short_en} ${u.loc_mn} ${u.loc_en} ${u.type_mn || ''} ${u.type_en || ''}`.toLowerCase();
      if (haystack.includes(q)) {
        hits.push(`
          <button type="button" class="search-hit" onclick="jumpToUni('${escapeHtml(u.id)}')">
            <strong>🎓 ${escapeHtml(name)}</strong>
            <span class="hit-sub">${escapeHtml(prog)}</span>
          </button>
        `);
      }
    });

    DATA.majors.forEach(m => {
      const name = currentLang === 'mn' ? m.name_mn : m.name_en;
      const unis = currentLang === 'mn' ? m.unis_mn : m.unis_en;
      const haystack = `${m.name_mn} ${m.name_en} ${m.core_mn} ${m.core_en} ${m.sec_mn} ${m.sec_en} ${m.unis_mn} ${m.unis_en}`.toLowerCase();
      if (haystack.includes(q)) {
        hits.push(`
          <button type="button" class="search-hit" onclick="jumpToMajor('${escapeHtml(m.id)}')">
            <strong>📚 ${escapeHtml(name)}</strong>
            <span class="hit-sub">${escapeHtml(unis)} · ${escapeHtml(m.sal)}</span>
          </button>
        `);
      }
    });

    Object.keys(DATA.guides).forEach(k => {
      const g = DATA.guides[k];
      const title = currentLang === 'mn' ? g.title_mn : g.title_en;
      const stepsText = [...g.steps_mn, ...g.steps_en].map(s => `${s.time || ''} ${s.t} ${s.d}`).join(' ');
      const docsText = [...g.docs_mn, ...g.docs_en].join(' ');
      const summaryText = Object.values(g.summary || {}).join(' ');
      const haystack = `${k} ${g.tab_mn} ${g.tab_en} ${g.title_mn} ${g.title_en} ${summaryText} ${stepsText} ${docsText} ${g.tip_mn || ''} ${g.tip_en || ''}`.toLowerCase();
      if (haystack.includes(q)) {
        hits.push(`
          <button type="button" class="search-hit" onclick="jumpToGuide('${escapeHtml(k)}')">
            <strong>📋 ${escapeHtml(title)}</strong>
            <span class="hit-sub">${escapeHtml(currentLang === 'mn' ? g.tab_mn : g.tab_en)}</span>
          </button>
        `);
      }
    });

    const gpaKeywords = 'gpa голч дүн кредит grade credit 4.0 converter хөрвүүлэгч';
    if (gpaKeywords.includes(q) || q.includes('gpa') || q.includes('голч')) {
      hits.push(`
        <button type="button" class="search-hit" onclick="switchMainTab('gpa')">
          <strong>🧮 ${escapeHtml(DATA.i18n[currentLang].gpa_title)}</strong>
          <span class="hit-sub">${escapeHtml(DATA.i18n[currentLang].gpa_tag)}</span>
        </button>
      `);
    }

    const eqKeywords = 'ielts sat eec бүйт дүйцүүлэх дүйцүүлэлт тэнцүүлэх equivalency convert эеш монгол хэл бичиг';
    if (eqKeywords.includes(q) || q.includes('ielts') || q.includes('sat') || q.includes('дүйц')) {
      hits.push(`
        <button type="button" class="search-hit" onclick="switchMainTab('equivalency')">
          <strong>🌐 ${escapeHtml(DATA.i18n[currentLang].eq_title)}</strong>
          <span class="hit-sub">${escapeHtml(DATA.i18n[currentLang].eq_tag)}</span>
        </button>
      `);
    }

    box.innerHTML =
      hits.join('') ||
      `<div style="font-size:13px; color:#64748b;">${
        currentLang === 'mn' ? 'Илэрц олдсонгүй.' : 'No results found.'
      }</div>`;
  };

  window.toggleMobileMenu = function (forceOpen) {
    const drawer = document.getElementById('mobileDrawer');
    const btn = document.getElementById('mobileMenuBtn');
    const nextOpen = typeof forceOpen === 'boolean' ? forceOpen : !drawer.classList.contains('open');
    drawer.classList.toggle('open', nextOpen);
    btn.setAttribute('aria-expanded', String(nextOpen));
  };

  window.setLang = function (lang) {
    if (lang !== 'mn' && lang !== 'en') return;
    currentLang = lang;
    safeStorageSet(STORAGE_KEYS.lang, lang);

    document.getElementById('btn-mn').classList.toggle('active', lang === 'mn');
    document.getElementById('btn-en').classList.toggle('active', lang === 'en');
    document.documentElement.lang = lang;

    const dict = DATA.i18n[lang];
    document.title = dict.page_title;

    document.querySelectorAll('[data-i18n]').forEach(el => {
      const k = el.getAttribute('data-i18n');
      if (dict[k]) el.innerHTML = dict[k];
    });

    const searchInput = document.getElementById('searchInput');
    searchInput.placeholder = dict.search_placeholder;
    searchInput.setAttribute('aria-label', dict.search_aria);

    renderGetStarted();
    renderRiasecQuiz();
    renderManualCareer();
    window.setCareerMode(careerMode);
    renderGuides();
    renderUniFilters();
    renderMajors();
    renderGpaCalculator();
    renderEquivalencySection();
    renderCompareTray();
    window.calcEyesh();
    window.handleSearch();
  };

  // --- GPA CALCULATOR ---
  function persistGpaCourses() {
    safeStorageSet(STORAGE_KEYS.gpaCourses, JSON.stringify(gpaCourses));
  }

  function getActiveScale() {
    return DATA.gpaScales[gpaScale] || DATA.gpaScales.mn_uni;
  }

  function getScaleEntryByLetter(letter, scale) {
    return scale.rows.find(r => r.letter === letter) || scale.rows[0];
  }

  function getScaleEntryByPct(pct, scale) {
    if (!Number.isFinite(pct) || pct < 0 || pct > 100) return null;
    for (let i = 0; i < scale.rows.length; i += 1) {
      if (pct >= scale.rows[i].minPct) return scale.rows[i];
    }
    return scale.rows[scale.rows.length - 1];
  }

  function getScaleEntryByGpaValue(gpaVal, scale) {
    if (!Number.isFinite(gpaVal) || gpaVal < 0 || gpaVal > 4) return null;
    let closest = scale.rows[0];
    let minDiff = Math.abs(gpaVal - closest.points);
    for (let i = 1; i < scale.rows.length; i += 1) {
      const diff = Math.abs(gpaVal - scale.rows[i].points);
      if (diff < minDiff) {
        minDiff = diff;
        closest = scale.rows[i];
      }
    }
    return closest;
  }

  function evalCourseRow(course, scale) {
    const cr = parseFloat(course.credits);
    const validCredits = Number.isFinite(cr) && cr > 0 && cr <= 30;
    if (gpaInputType === 'percent') {
      const pct = parseFloat(course.percent);
      const entry = getScaleEntryByPct(pct, scale);
      if (!entry) return { valid: false, validCredits, credits: cr, points: null, letter: '—', pctApprox: null };
      return {
        valid: validCredits,
        validCredits,
        credits: cr,
        points: entry.points,
        letter: entry.letter,
        pctApprox: pct
      };
    }

    const entry = scale.rows.find(r => r.letter === course.letter) || null;
    if (!entry) return { valid: false, validCredits, credits: cr, points: null, letter: '—', pctApprox: null };
    return {
      valid: validCredits,
      validCredits,
      credits: cr,
      points: entry.points,
      letter: entry.letter,
      pctApprox: Math.round((entry.minPct + entry.maxPct) / 2)
    };
  }

  function computeGpaSummary() {
    const scale = getActiveScale();
    let semesterCredits = 0;
    let semesterQualityPoints = 0;
    let weightedPctSum = 0;
    let validCourseCount = 0;

    gpaCourses.forEach(c => {
      const res = evalCourseRow(c, scale);
      if (res.valid) {
        semesterCredits += res.credits;
        semesterQualityPoints += res.credits * res.points;
        weightedPctSum += res.credits * res.pctApprox;
        validCourseCount += 1;
      }
    });

    const semesterGpa = semesterCredits > 0 ? semesterQualityPoints / semesterCredits : null;
    const avgPctApprox = semesterCredits > 0 ? weightedPctSum / semesterCredits : null;

    const prevG = parseFloat(gpaPrevGpa);
    const prevC = parseFloat(gpaPrevCredits);
    const hasPrev =
      gpaPrevGpa.trim() !== '' &&
      gpaPrevCredits.trim() !== '' &&
      Number.isFinite(prevG) &&
      prevG >= 0 &&
      prevG <= 4 &&
      Number.isFinite(prevC) &&
      prevC > 0;

    let cumulativeCredits = semesterCredits;
    let cumulativeGpa = semesterGpa;
    if (hasPrev) {
      cumulativeCredits = semesterCredits + prevC;
      const totalPts = semesterQualityPoints + prevG * prevC;
      cumulativeGpa = cumulativeCredits > 0 ? totalPts / cumulativeCredits : null;
    }

    return {
      scale,
      semesterCredits,
      semesterQualityPoints,
      semesterGpa,
      avgPctApprox,
      validCourseCount,
      hasPrev,
      prevGpaVal: hasPrev ? prevG : null,
      prevCreditsVal: hasPrev ? prevC : null,
      cumulativeCredits,
      cumulativeGpa,
      effectiveGpa: hasPrev ? cumulativeGpa : semesterGpa
    };
  }

  function getGpaStanding(gpaVal) {
    const isMn = currentLang === 'mn';
    if (gpaVal === null) return { label: isMn ? 'Мэдээлэл дутуу' : 'Incomplete', cls: 'b-blue' };
    if (gpaVal >= 3.7) return { label: isMn ? 'Онцгой сайн (High Honors)' : 'High Honors (Summa)', cls: 'b-green' };
    if (gpaVal >= 3.2) return { label: isMn ? 'Тэтгэлэгт өрсөлдөхүйц' : 'Scholarship Competitive', cls: 'b-green' };
    if (gpaVal >= 2.8) return { label: isMn ? 'Сайн (Good Standing)' : 'Good Standing', cls: 'b-blue' };
    if (gpaVal >= 2.0) return { label: isMn ? 'Хангалттай' : 'Satisfactory', cls: 'b-gold' };
    return { label: isMn ? 'Сайжруулах шаардлагатай' : 'Needs Improvement', cls: 'b-red' };
  }

  function renderScholarshipBenchmarks(gpaVal, pctVal) {
    const isMn = currentLang === 'mn';
    const items = [
      {
        guide: 'bzs',
        name: isMn ? 'БЗС / Илгээлт (2.8+)' : 'ELF / Loan Fund (2.8+)',
        pass: gpaVal !== null && gpaVal >= 2.8
      },
      {
        guide: 'ot',
        name: isMn ? 'Оюу Толгой (3.2+)' : 'Oyu Tolgoi (3.2+)',
        pass: gpaVal !== null && gpaVal >= 3.2
      },
      {
        guide: 'gks',
        name: isMn ? 'GKS Солонгос (80%+)' : 'GKS Korea (80%+)',
        pass: pctVal !== null ? pctVal >= 80 : gpaVal !== null && gpaVal >= 2.7
      },
      {
        guide: 'mext',
        name: isMn ? 'MEXT Япон (85%+)' : 'MEXT Japan (85%+)',
        pass: pctVal !== null ? pctVal >= 85 : gpaVal !== null && gpaVal >= 3.1
      },
      {
        guide: 'hungary',
        name: isMn ? 'Унгар (70%+ / Анагаах 90%+)' : 'Hungary (70%+ / Med 90%+)',
        pass: pctVal !== null ? pctVal >= 70 : gpaVal !== null && gpaVal >= 2.0
      }
    ];

    return `
      <div class="gpa-benchmarks">
        <div class="gpa-bench-title">${isMn ? '🎓 Тэтгэлгийн голч дүнгийн жишиг шаардлага:' : '🎓 Scholarship GPA Benchmark Check:'}</div>
        <div class="gpa-bench-pills">
          ${items
            .map(
              it => `
            <button type="button" class="gpa-bench-pill ${it.pass ? 'pass' : 'miss'}" onclick="jumpToGuide('${it.guide}')">
              <span>${it.pass ? '✓' : '•'}</span>
              <span>${escapeHtml(it.name)}</span>
            </button>
          `
            )
            .join('')}
        </div>
      </div>
    `;
  }

  function renderGpaScaleSidebar() {
    const box = document.getElementById('gpaScaleSidebar');
    if (!box) return;
    const scale = getActiveScale();
    const isMn = currentLang === 'mn';

    box.innerHTML = `
      <div class="gpa-scale-badge">${escapeHtml(isMn ? scale.name_mn : scale.name_en)}</div>
      <table class="gpa-scale-table">
        <thead>
          <tr>
            <th>${isMn ? 'Үсэг' : 'Grade'}</th>
            <th>${isMn ? 'Хувь (%)' : 'Percent'}</th>
            <th>${isMn ? 'Оноо' : 'Points'}</th>
          </tr>
        </thead>
        <tbody>
          ${scale.rows
            .map(
              r => `
            <tr>
              <td><strong>${escapeHtml(r.letter)}</strong></td>
              <td class="num-tabular">${r.minPct}–${r.maxPct}%</td>
              <td class="num-tabular"><strong>${r.points.toFixed(1)}</strong></td>
            </tr>
          `
            )
            .join('')}
        </tbody>
      </table>
    `;
  }

  function renderGpaResultSummary() {
    const out = document.getElementById('gpaResultSummary');
    if (!out) return;
    const isMn = currentLang === 'mn';
    const summary = computeGpaSummary();
    const displayGpa = summary.effectiveGpa;
    const standing = getGpaStanding(displayGpa);
    const barPct = displayGpa !== null ? Math.max(0, Math.min(100, Math.round((displayGpa / 4.0) * 100))) : 0;

    out.innerHTML = `
      <div class="gpa-summary-top">
        <div>
          <div class="gpa-summary-kicker">
            ${summary.hasPrev
              ? (isMn ? 'НИЙТ ХУРИМТЛАГДСАН ГОЛЧ (CUMULATIVE GPA)' : 'CUMULATIVE GPA')
              : (isMn ? 'УЛИРЛЫН ЖИГНЭСЭН ГОЛЧ (SEMESTER GPA)' : 'SEMESTER WEIGHTED GPA')}
          </div>
          <div class="gpa-summary-score num-tabular">
            ${displayGpa !== null ? displayGpa.toFixed(2) : '—'}
            <span>/ 4.00</span>
          </div>
        </div>
        <div class="gpa-summary-meta">
          <span class="${standing.cls}">${escapeHtml(standing.label)}</span>
          <div class="gpa-summary-stats num-tabular">
            ${summary.hasPrev && summary.semesterGpa !== null
              ? `<span>${isMn ? 'Энэ улирал:' : 'Term:'} <strong>${summary.semesterGpa.toFixed(2)}</strong></span>`
              : ''}
            <span>${isMn ? 'Нийт кредит:' : 'Credits:'} <strong>${summary.cumulativeCredits}</strong></span>
            ${summary.avgPctApprox !== null
              ? `<span>${isMn ? 'Дундаж %:' : 'Est. %:'} <strong>~${summary.avgPctApprox.toFixed(1)}%</strong></span>`
              : ''}
          </div>
        </div>
      </div>
      <div class="score-bar-track"><div class="score-bar-fill" style="width:${barPct}%"></div></div>
      ${renderScholarshipBenchmarks(displayGpa, summary.avgPctApprox)}
    `;
  }

  function renderGpaCoursesView() {
    const container = document.getElementById('gpaCoursesContainer');
    if (!container) return;
    const isMn = currentLang === 'mn';
    const scale = getActiveScale();

    container.innerHTML = `
      <div class="gpa-toolbar">
        <div class="gpa-control-group">
          <label for="gpaScaleSelect">${isMn ? 'Үнэлгээний систем:' : 'Grading Scale:'}</label>
          <select id="gpaScaleSelect" class="sort-select" onchange="setGpaScale(this.value)">
            <option value="mn_uni" ${gpaScale === 'mn_uni' ? 'selected' : ''}>${escapeHtml(isMn ? DATA.gpaScales.mn_uni.name_mn : DATA.gpaScales.mn_uni.name_en)}</option>
            <option value="intl" ${gpaScale === 'intl' ? 'selected' : ''}>${escapeHtml(isMn ? DATA.gpaScales.intl.name_mn : DATA.gpaScales.intl.name_en)}</option>
          </select>
        </div>

        <div class="gpa-input-toggle" role="group" aria-label="${isMn ? 'Дүн оруулах хэлбэр' : 'Grade input format'}">
          <button type="button" class="filter-btn ${gpaInputType === 'letter' ? 'active' : ''}" onclick="setGpaInputType('letter')">
            ${isMn ? '🔤 Үсгээр (A–F)' : '🔤 Letter (A–F)'}
          </button>
          <button type="button" class="filter-btn ${gpaInputType === 'percent' ? 'active' : ''}" onclick="setGpaInputType('percent')">
            ${isMn ? '💯 Хувиар (0–100%)' : '💯 Percent (0–100%)'}
          </button>
        </div>
      </div>

      <div class="gpa-rows-header" aria-hidden="true">
        <span>${isMn ? 'Хичээлийн нэр' : 'Course Name'}</span>
        <span>${isMn ? 'Кредит' : 'Credits'}</span>
        <span>${gpaInputType === 'letter' ? (isMn ? 'Үсгэн дүн' : 'Letter Grade') : (isMn ? 'Оноо (0–100)' : 'Score (0–100)')}</span>
        <span>${isMn ? '4.0 Оноо' : 'Points'}</span>
        <span></span>
      </div>

      <div class="gpa-rows-list" id="gpaRowsList">
        ${gpaCourses
          .map((c, idx) => {
            const evalRes = evalCourseRow(c, scale);
            const badgeText = evalRes.points !== null
              ? (gpaInputType === 'percent' ? `${evalRes.letter} (${evalRes.points.toFixed(1)})` : evalRes.points.toFixed(1))
              : '—';
            return `
              <div class="gpa-course-row" data-course-idx="${idx}">
                <input
                  type="text"
                  class="gpa-input"
                  value="${escapeHtml(c.name)}"
                  placeholder="${isMn ? `Хичээл ${idx + 1}` : `Course ${idx + 1}`}"
                  aria-label="${isMn ? `Хичээл ${idx + 1}-ийн нэр` : `Course ${idx + 1} name`}"
                  oninput="updateGpaCourse(${idx}, 'name', this.value)"
                >
                <input
                  type="number"
                  class="gpa-input num-tabular"
                  value="${escapeHtml(c.credits)}"
                  min="0.5"
                  max="30"
                  step="0.5"
                  aria-label="${isMn ? `Хичээл ${idx + 1}-ийн кредит` : `Course ${idx + 1} credits`}"
                  oninput="updateGpaCourse(${idx}, 'credits', this.value)"
                >
                ${
                  gpaInputType === 'letter'
                    ? `<select
                        class="gpa-input"
                        aria-label="${isMn ? `Хичээл ${idx + 1}-ийн дүн` : `Course ${idx + 1} grade`}"
                        onchange="updateGpaCourse(${idx}, 'letter', this.value)"
                      >
                        ${scale.rows
                          .map(
                            r => `<option value="${escapeHtml(r.letter)}" ${c.letter === r.letter ? 'selected' : ''}>${escapeHtml(r.letter)} (${r.minPct}–${r.maxPct}%)</option>`
                          )
                          .join('')}
                      </select>`
                    : `<input
                        type="number"
                        class="gpa-input num-tabular"
                        value="${escapeHtml(c.percent)}"
                        min="0"
                        max="100"
                        step="0.5"
                        aria-label="${isMn ? `Хичээл ${idx + 1}-ийн хувь` : `Course ${idx + 1} percent`}"
                        oninput="updateGpaCourse(${idx}, 'percent', this.value)"
                      >`
                }
                <span class="gpa-row-point num-tabular" id="gpaRowPoint-${idx}">${escapeHtml(badgeText)}</span>
                <button
                  type="button"
                  class="gpa-remove-btn"
                  onclick="removeGpaCourse(${idx})"
                  title="${isMn ? 'Устгах' : 'Remove'}"
                  aria-label="${isMn ? `Хичээл ${idx + 1}-ийг устгах` : `Remove course ${idx + 1}`}"
                  ${gpaCourses.length <= 1 ? 'disabled' : ''}
                >✕</button>
              </div>
            `;
          })
          .join('')}
      </div>

      <div class="gpa-actions-bar">
        <button type="button" class="btn-primary-gold" style="padding:9px 16px; font-size:13px;" onclick="addGpaCourse()">
          ${isMn ? '+ Хичээл нэмэх' : '+ Add Course'}
        </button>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button type="button" class="btn-secondary-sm" onclick="loadSampleGpaCourses()">
            ${isMn ? '↺ Жишээ ачаалах' : '↺ Load Sample'}
          </button>
          <button type="button" class="btn-secondary-sm" onclick="clearGpaCourses()">
            ${isMn ? '🗑️ Цэвэрлэх' : '🗑️ Clear'}
          </button>
        </div>
      </div>

      <div class="gpa-prev-box">
        <div class="gpa-prev-title">${isMn ? '📈 Өмнөх улирлуудын голч нэмж бодох (Сонголттой)' : '📈 Include Previous Cumulative GPA (Optional)'}</div>
        <div class="gpa-prev-inputs">
          <div>
            <label for="gpaPrevGpaInput">${isMn ? 'Өмнөх голч (0.00–4.00)' : 'Previous GPA (0.00–4.00)'}</label>
            <input type="number" id="gpaPrevGpaInput" class="gpa-input num-tabular" min="0" max="4" step="0.01" placeholder="3.40" value="${escapeHtml(gpaPrevGpa)}" oninput="updatePrevGpa('gpa', this.value)">
          </div>
          <div>
            <label for="gpaPrevCreditsInput">${isMn ? 'Өмнөх нийт кредит' : 'Previous Credits'}</label>
            <input type="number" id="gpaPrevCreditsInput" class="gpa-input num-tabular" min="0" max="300" step="0.5" placeholder="60" value="${escapeHtml(gpaPrevCredits)}" oninput="updatePrevGpa('credits', this.value)">
          </div>
        </div>
      </div>

      <div class="gpa-result-card" id="gpaResultSummary" aria-live="polite"></div>
    `;

    renderGpaResultSummary();
  }

  function renderGpaConvertOutput() {
    const out = document.getElementById('gpaConvertResult');
    if (!out) return;
    const isMn = currentLang === 'mn';
    const scale = getActiveScale();
    const pct = gpaQuickPct;
    const entry = getScaleEntryByPct(pct, scale);
    const linear4 = Number.isFinite(pct) && pct >= 0 && pct <= 100
      ? Math.max(0, Math.min(4, ((pct - 55) / 45) * 4))
      : null;

    if (!entry) {
      out.innerHTML = `<span style="color:#b91c1c; font-weight:700; font-size:13px;">${
        isMn ? '0–100 хооронд хувийн оноо оруулна уу.' : 'Please enter a percentage between 0 and 100.'
      }</span>`;
      return;
    }

    const standing = getGpaStanding(entry.points);
    const barPct = Math.round((entry.points / 4.0) * 100);

    out.innerHTML = `
      <div class="gpa-summary-top">
        <div>
          <div class="gpa-summary-kicker">${isMn ? 'ХӨРВҮҮЛСЭН 4.0 ГОЛЧ' : 'CONVERTED 4.0 GPA'}</div>
          <div class="gpa-summary-score num-tabular">${entry.points.toFixed(2)} <span>/ 4.00 (${escapeHtml(entry.letter)})</span></div>
        </div>
        <div class="gpa-summary-meta">
          <span class="${standing.cls}">${escapeHtml(standing.label)}</span>
          <div class="gpa-summary-stats num-tabular">
            <span>${isMn ? 'Оруулсан хувь:' : 'Input %:'} <strong>${pct.toFixed(1)}%</strong></span>
            ${linear4 !== null ? `<span>${isMn ? 'Тасралтгүй тооцоо:' : 'Linear est.:'} <strong>${linear4.toFixed(2)}</strong></span>` : ''}
          </div>
        </div>
      </div>
      <div class="score-bar-track"><div class="score-bar-fill" style="width:${barPct}%"></div></div>
      ${renderScholarshipBenchmarks(entry.points, pct)}
    `;
  }

  function renderGpaConvertView() {
    const container = document.getElementById('gpaConvertContainer');
    if (!container) return;
    const isMn = currentLang === 'mn';
    const scale = getActiveScale();
    const entry = getScaleEntryByPct(gpaQuickPct, scale) || scale.rows[0];

    container.innerHTML = `
      <div class="gpa-toolbar">
        <div class="gpa-control-group">
          <label for="gpaConvertScaleSelect">${isMn ? 'Үнэлгээний систем:' : 'Grading Scale:'}</label>
          <select id="gpaConvertScaleSelect" class="sort-select" onchange="setGpaScale(this.value)">
            <option value="mn_uni" ${gpaScale === 'mn_uni' ? 'selected' : ''}>${escapeHtml(isMn ? DATA.gpaScales.mn_uni.name_mn : DATA.gpaScales.mn_uni.name_en)}</option>
            <option value="intl" ${gpaScale === 'intl' ? 'selected' : ''}>${escapeHtml(isMn ? DATA.gpaScales.intl.name_mn : DATA.gpaScales.intl.name_en)}</option>
          </select>
        </div>
      </div>

      <div class="gpa-convert-grid">
        <div>
          <label for="gpaQuickPctInput" class="manual-section-label">${isMn ? 'ЕБС / Дүнгийн хуулбарын хувь (0–100%)' : 'Transcript Percentage (0–100%)'}</label>
          <input type="number" id="gpaQuickPctInput" class="gpa-input num-tabular" min="0" max="100" step="0.5" value="${gpaQuickPct}" oninput="updateQuickConverter('pct', this.value)">
          <input type="range" id="gpaQuickPctSlider" class="gpa-range" min="50" max="100" step="0.5" value="${Math.max(50, gpaQuickPct)}" oninput="updateQuickConverter('pct', this.value)">
        </div>
        <div>
          <label for="gpaQuickGpaInput" class="manual-section-label">${isMn ? 'Эсвэл 4.0 голч оруулах (0.00–4.00)' : 'Or Enter 4.0 GPA (0.00–4.00)'}</label>
          <input type="number" id="gpaQuickGpaInput" class="gpa-input num-tabular" min="0" max="4" step="0.1" value="${entry.points.toFixed(1)}" oninput="updateQuickConverter('gpa', this.value)">
          <div class="preset-row" style="margin-top:10px; margin-bottom:0;">
            <span class="preset-lbl">${isMn ? 'Жишиг:' : 'Presets:'}</span>
            <button type="button" class="preset-pill num-tabular" onclick="applyGpaPreset(75)">75%</button>
            <button type="button" class="preset-pill num-tabular" onclick="applyGpaPreset(80)">80%</button>
            <button type="button" class="preset-pill num-tabular" onclick="applyGpaPreset(85)">85%</button>
            <button type="button" class="preset-pill num-tabular" onclick="applyGpaPreset(92)">92%</button>
            <button type="button" class="preset-pill num-tabular" onclick="applyGpaPreset(96)">96%</button>
          </div>
        </div>
      </div>

      <div class="gpa-result-card" id="gpaConvertResult" aria-live="polite" style="margin-top:16px;"></div>
    `;

    renderGpaConvertOutput();
  }

  function renderGpaCalculator() {
    renderGpaCoursesView();
    renderGpaConvertView();
    renderGpaScaleSidebar();
    window.setGpaMode(gpaMode);
  }

  window.setGpaMode = function (mode) {
    if (mode !== 'courses' && mode !== 'convert') return;
    gpaMode = mode;
    safeStorageSet(STORAGE_KEYS.gpaMode, mode);

    const coursesBtn = document.getElementById('gpa-mode-courses');
    const convertBtn = document.getElementById('gpa-mode-convert');
    const coursesBox = document.getElementById('gpaCoursesContainer');
    const convertBox = document.getElementById('gpaConvertContainer');

    if (coursesBtn && convertBtn) {
      coursesBtn.classList.toggle('active', mode === 'courses');
      coursesBtn.setAttribute('aria-selected', String(mode === 'courses'));
      convertBtn.classList.toggle('active', mode === 'convert');
      convertBtn.setAttribute('aria-selected', String(mode === 'convert'));
    }

    if (coursesBox && convertBox) {
      coursesBox.hidden = mode !== 'courses';
      convertBox.hidden = mode !== 'convert';
    }
  };

  window.setGpaScale = function (scaleId) {
    if (!DATA.gpaScales || !DATA.gpaScales[scaleId]) return;
    gpaScale = scaleId;
    safeStorageSet(STORAGE_KEYS.gpaScale, scaleId);
    const scale = getActiveScale();
    const validLetters = new Set(scale.rows.map(r => r.letter));
    gpaCourses.forEach(c => {
      if (!validLetters.has(c.letter)) {
        const entry = getScaleEntryByPct(parseFloat(c.percent), scale) || scale.rows[0];
        c.letter = entry.letter;
      }
    });
    persistGpaCourses();
    renderGpaCalculator();
    renderGetStarted();
  };

  window.setGpaInputType = function (type) {
    if (type !== 'letter' && type !== 'percent') return;
    const scale = getActiveScale();
    if (type === 'percent' && gpaInputType === 'letter') {
      gpaCourses.forEach(c => {
        const entry = getScaleEntryByLetter(c.letter, scale);
        if (!c.percent || Number.isNaN(parseFloat(c.percent))) {
          c.percent = String(Math.round((entry.minPct + entry.maxPct) / 2));
        }
      });
    } else if (type === 'letter' && gpaInputType === 'percent') {
      gpaCourses.forEach(c => {
        const entry = getScaleEntryByPct(parseFloat(c.percent), scale);
        if (entry) c.letter = entry.letter;
      });
    }
    gpaInputType = type;
    safeStorageSet(STORAGE_KEYS.gpaInputType, type);
    persistGpaCourses();
    renderGpaCoursesView();
    renderGetStarted();
  };

  window.updateGpaCourse = function (idx, field, val) {
    const course = gpaCourses[idx];
    if (!course) return;
    course[field] = val;
    const scale = getActiveScale();
    if (field === 'letter') {
      const entry = getScaleEntryByLetter(val, scale);
      course.percent = String(Math.round((entry.minPct + entry.maxPct) / 2));
    } else if (field === 'percent') {
      const entry = getScaleEntryByPct(parseFloat(val), scale);
      if (entry) course.letter = entry.letter;
    }
    persistGpaCourses();

    const pointEl = document.getElementById(`gpaRowPoint-${idx}`);
    if (pointEl) {
      const evalRes = evalCourseRow(course, scale);
      pointEl.textContent = evalRes.points !== null
        ? (gpaInputType === 'percent' ? `${evalRes.letter} (${evalRes.points.toFixed(1)})` : evalRes.points.toFixed(1))
        : '—';
    }
    renderGpaResultSummary();
    renderGetStarted();
  };

  window.addGpaCourse = function () {
    gpaCourses.push({ id: `c_${Date.now()}`, name: '', credits: '3', letter: 'A', percent: '95' });
    persistGpaCourses();
    renderGpaCoursesView();
    renderGetStarted();
  };

  window.removeGpaCourse = function (idx) {
    if (gpaCourses.length <= 1) return;
    gpaCourses.splice(idx, 1);
    persistGpaCourses();
    renderGpaCoursesView();
    renderGetStarted();
  };

  window.loadSampleGpaCourses = function () {
    gpaCourses = createSampleCourses();
    persistGpaCourses();
    renderGpaCoursesView();
    renderGetStarted();
  };

  window.clearGpaCourses = function () {
    gpaCourses = [{ id: `c_${Date.now()}`, name: '', credits: '3', letter: 'A', percent: '95' }];
    gpaPrevGpa = '';
    gpaPrevCredits = '';
    safeStorageSet(STORAGE_KEYS.gpaPrevGpa, '');
    safeStorageSet(STORAGE_KEYS.gpaPrevCredits, '');
    persistGpaCourses();
    renderGpaCoursesView();
    renderGetStarted();
  };

  window.updatePrevGpa = function (field, val) {
    if (field === 'gpa') {
      gpaPrevGpa = val;
      safeStorageSet(STORAGE_KEYS.gpaPrevGpa, val);
    } else {
      gpaPrevCredits = val;
      safeStorageSet(STORAGE_KEYS.gpaPrevCredits, val);
    }
    renderGpaResultSummary();
    renderGetStarted();
  };

  window.updateQuickConverter = function (source, val) {
    const scale = getActiveScale();
    const num = parseFloat(val);
    if (source === 'pct') {
      gpaQuickPct = num;
      if (Number.isFinite(num) && num >= 0 && num <= 100) {
        safeStorageSet(STORAGE_KEYS.gpaQuickPct, String(num));
        const pctInput = document.getElementById('gpaQuickPctInput');
        const slider = document.getElementById('gpaQuickPctSlider');
        const gpaInput = document.getElementById('gpaQuickGpaInput');
        if (pctInput && document.activeElement !== pctInput) pctInput.value = num;
        if (slider && document.activeElement !== slider) slider.value = Math.max(50, num);
        const entry = getScaleEntryByPct(num, scale);
        if (gpaInput && entry && document.activeElement !== gpaInput) {
          gpaInput.value = entry.points.toFixed(1);
        }
      }
    } else if (source === 'gpa') {
      const entry = getScaleEntryByGpaValue(num, scale);
      if (entry) {
        const midPct = Math.round((entry.minPct + entry.maxPct) / 2);
        gpaQuickPct = midPct;
        safeStorageSet(STORAGE_KEYS.gpaQuickPct, String(midPct));
        const pctInput = document.getElementById('gpaQuickPctInput');
        const slider = document.getElementById('gpaQuickPctSlider');
        if (pctInput) pctInput.value = midPct;
        if (slider) slider.value = Math.max(50, midPct);
      } else {
        gpaQuickPct = NaN;
      }
    }
    renderGpaConvertOutput();
  };

  window.applyGpaPreset = function (pctVal) {
    gpaQuickPct = pctVal;
    safeStorageSet(STORAGE_KEYS.gpaQuickPct, String(pctVal));
    const pctInput = document.getElementById('gpaQuickPctInput');
    const slider = document.getElementById('gpaQuickPctSlider');
    const gpaInput = document.getElementById('gpaQuickGpaInput');
    const entry = getScaleEntryByPct(pctVal, getActiveScale());
    if (pctInput) pctInput.value = pctVal;
    if (slider) slider.value = Math.max(50, pctVal);
    if (gpaInput && entry) gpaInput.value = entry.points.toFixed(1);
    renderGpaConvertOutput();
  };

  // --- IELTS & SAT -> EYESH EQUIVALENCY ---
  function findIeltsRow(score) {
    const rows = DATA.examEquivalency.ielts;
    if (!Number.isFinite(score) || score < 0 || score > 9) return null;
    const rounded = Math.round(score * 2) / 2;
    for (let i = 0; i < rows.length; i += 1) {
      if (rounded >= rows[i].min && rounded <= rows[i].max) return rows[i];
    }
    return rows[rows.length - 1];
  }

  function findSatRow(score) {
    const rows = DATA.examEquivalency.satSection;
    if (!Number.isFinite(score) || score < 200 || score > 800) return null;
    const rounded = Math.round(score);
    for (let i = 0; i < rows.length; i += 1) {
      if (rounded >= rows[i].min && rounded <= rows[i].max) return rows[i];
    }
    return rows[rows.length - 1];
  }

  function interpolateSatScore(score, row) {
    if (!row || !row.qualified) return 0;
    const spanIn = Math.max(1, row.max - row.min);
    const ratio = (score - row.min) / spanIn;
    return Math.round(row.eyeshMin + ratio * (row.eyeshMax - row.eyeshMin));
  }

  function renderEqRulesSidebar() {
    const box = document.getElementById('eqRulesSidebar');
    if (!box) return;
    const isMn = currentLang === 'mn';
    const items = isMn
      ? [
          { k: 'Хүлээн зөвшөөрөх шалгалт', v: 'IELTS, SAT, TOEFL iBT, PTE, Cambridge, IB' },
          { k: 'Дүйцэх хичээл', v: 'Зөвхөн Англи хэл (IELTS/SAT R&W) ба Математик (SAT Math)' },
          { k: 'Хамгийн бага оноо', v: 'IELTS 5.0+ • SAT хэсэг тус бүр 501+' },
          { k: 'Хүчинтэй хугацаа', v: 'Шалгалт өгснөөс хойш 2 жил' },
          { k: 'Хүсэлт гаргах эцсийн хугацаа', v: 'ЭЕШ эхлэхээс ажлын 15+ хоногийн өмнө' },
          { k: 'Хянах хугацаа', v: 'Ажлын 10 хоногт цахим батламж олгоно' },
          { k: 'Заавал шаардах нэмэлт', v: 'Монгол хэл бичгийн шалгалт (400+)' }
        ]
      : [
          { k: 'Accepted Exams', v: 'IELTS, SAT, TOEFL iBT, PTE, Cambridge, IB' },
          { k: 'Eligible Subjects', v: 'English (IELTS / SAT R&W) & Math (SAT Math) only' },
          { k: 'Minimum Threshold', v: 'IELTS 5.0+ • SAT 501+ per section' },
          { k: 'Score Validity', v: 'Within 2 years of test date' },
          { k: 'Application Window', v: '15+ working days before EYESH begins' },
          { k: 'Review Time', v: '10 working days for digital certificate' },
          { k: 'Mandatory Exam', v: 'Mongolian Language & Script (400+)' }
        ];

    box.innerHTML = `
      <div class="eq-rules-list">
        ${items
          .map(
            it => `
          <div class="eq-rule-item">
            <span>${escapeHtml(it.k)}</span>
            <strong>${escapeHtml(it.v)}</strong>
          </div>
        `
          )
          .join('')}
      </div>
      <div style="display:flex; flex-direction:column; gap:8px; margin-top:12px;">
        <a href="https://www.eec.mn" target="_blank" rel="noopener noreferrer" class="btn-primary-gold" style="text-align:center; text-decoration:none; padding:9px 12px; font-size:12.5px;">
          ${isMn ? 'БҮТ Дүйцүүлэлтийн Систем (eec.mn) ↗' : 'EEC Equivalency Portal (eec.mn) ↗'}
        </a>
        <a href="https://eyesh.eec.mn" target="_blank" rel="noopener noreferrer" class="btn-secondary-sm" style="text-align:center; text-decoration:none; padding:8px 12px;">
          ${isMn ? 'ЭЕШ Бүртгэлийн Портал (eyesh.eec.mn) ↗' : 'EYESH Registration (eyesh.eec.mn) ↗'}
        </a>
      </div>
    `;
  }

  function renderEqResultOutput() {
    const out = document.getElementById('eqResultOutput');
    if (!out) return;
    const isMn = currentLang === 'mn';

    if (eqExam === 'ielts') {
      const row = findIeltsRow(eqIelts);
      if (!row) {
        out.innerHTML = `<span style="color:#b91c1c; font-weight:700; font-size:13px;">${
          isMn ? 'IELTS оноо 0.0–9.0 хооронд байх ёстой.' : 'IELTS score must be between 0.0 and 9.0.'
        }</span>`;
        return;
      }

      const estScore = row.qualified ? row.eyeshMid : 0;
      const barPct = row.qualified ? Math.max(0, Math.min(100, Math.round(((estScore - 200) / 600) * 100))) : 0;
      const eligibleCount = row.qualified
        ? DATA.universities.filter(u => estScore >= u.threshold).length
        : 0;

      out.innerHTML = `
        <div class="gpa-summary-top">
          <div>
            <div class="gpa-summary-kicker">${isMn ? 'ЭЕШ АНГЛИ ХЭЛ — ДҮЙЦЭХ ЖИШИГ ОНОО' : 'ESTIMATED EYESH ENGLISH SCORE'}</div>
            <div class="gpa-summary-score num-tabular">
              ${row.qualified ? `${row.eyeshMin}–${row.eyeshMax}` : (isMn ? 'Дүйцэхгүй' : 'Not Eligible')}
              ${row.qualified ? `<span>/ 800 (${isMn ? 'Үсэг:' : 'Grade:'} ${escapeHtml(row.grade)})</span>` : ''}
            </div>
          </div>
          <div class="gpa-summary-meta">
            <span class="${row.qualified ? 'b-green' : 'b-red'}">${
              row.qualified
                ? (isMn ? `✓ Дүйцнэ (${escapeHtml(row.pct)})` : `✓ Eligible (${escapeHtml(row.pct)})`)
                : (isMn ? '✕ 5.0+ шаардлагатай' : '✕ Requires 5.0+')
            }</span>
            ${row.qualified
              ? `<div class="gpa-summary-stats num-tabular">
                  <span>${isMn ? 'Дундаж тооцоо:' : 'Midpoint:'} <strong>~${estScore}</strong></span>
                  <span>${isMn ? 'Тэнцэх боломжтой сургууль:' : 'Est. eligible unis:'} <strong>${eligibleCount}/${DATA.universities.length}</strong></span>
                </div>`
              : ''}
          </div>
        </div>
        <div class="score-bar-track"><div class="score-bar-fill" style="width:${barPct}%"></div></div>
        <div class="eq-note-line">${escapeHtml(isMn ? row.note_mn : row.note_en)}</div>
        ${
          row.qualified
            ? `<div class="eq-apply-row">
                <button type="button" class="btn-primary-gold" style="padding:8px 14px; font-size:12.5px;" onclick="applyEqToEyesh('core', ${estScore})">
                  ${isMn ? `Суурь (70%)-д ~${estScore} оруулах →` : `Use ~${estScore} as Core (70%) →`}
                </button>
                <button type="button" class="btn-secondary-sm" onclick="applyEqToEyesh('sec', ${estScore})">
                  ${isMn ? `Дагалдах (30%)-д ~${estScore} оруулах →` : `Use ~${estScore} as Secondary (30%) →`}
                </button>
              </div>`
            : ''
        }
      `;
    } else {
      const mathRow = findSatRow(eqSatMath);
      const rwRow = findSatRow(eqSatRw);
      if (!mathRow || !rwRow) {
        out.innerHTML = `<span style="color:#b91c1c; font-weight:700; font-size:13px;">${
          isMn ? 'SAT хэсгийн оноо 200–800 хооронд байх ёстой.' : 'Each SAT section must be between 200 and 800.'
        }</span>`;
        return;
      }

      const mathEst = interpolateSatScore(eqSatMath, mathRow);
      const rwEst = interpolateSatScore(eqSatRw, rwRow);
      const bothOk = mathRow.qualified && rwRow.qualified;
      const weightedMathCore = bothOk ? Math.round(mathEst * 0.7 + rwEst * 0.3) : null;
      const totalSat = Math.round(eqSatMath) + Math.round(eqSatRw);

      out.innerHTML = `
        <div class="eq-sat-cards">
          <div class="eq-sat-card ${mathRow.qualified ? 'ok' : 'fail'}">
            <div class="eq-sat-label">${isMn ? '📐 SAT Math → ЭЕШ Математик' : '📐 SAT Math → EYESH Math'}</div>
            <div class="eq-sat-val num-tabular">
              ${mathRow.qualified ? `${mathRow.eyeshMin}–${mathRow.eyeshMax} (~${mathEst})` : (isMn ? 'Дүйцэхгүй' : 'Not Eligible')}
            </div>
            <div class="eq-sat-sub">${
              mathRow.qualified
                ? `${isMn ? 'Үнэлгээ:' : 'Grade:'} <strong>${escapeHtml(mathRow.grade)}</strong> (${escapeHtml(mathRow.pct)})`
                : (isMn ? 'Хэсэг 501+ байх шаардлагатай' : 'Section requires 501+')
            }</div>
          </div>
          <div class="eq-sat-card ${rwRow.qualified ? 'ok' : 'fail'}">
            <div class="eq-sat-label">${isMn ? '📖 SAT R&W → ЭЕШ Англи хэл' : '📖 SAT R&W → EYESH English'}</div>
            <div class="eq-sat-val num-tabular">
              ${rwRow.qualified ? `${rwRow.eyeshMin}–${rwRow.eyeshMax} (~${rwEst})` : (isMn ? 'Дүйцэхгүй' : 'Not Eligible')}
            </div>
            <div class="eq-sat-sub">${
              rwRow.qualified
                ? `${isMn ? 'Үнэлгээ:' : 'Grade:'} <strong>${escapeHtml(rwRow.grade)}</strong> (${escapeHtml(rwRow.pct)})`
                : (isMn ? 'Хэсэг 501+ байх шаардлагатай' : 'Section requires 501+')
            }</div>
          </div>
        </div>
        <div class="eq-note-line" style="margin-top:10px;">
          ${isMn ? `Нийт SAT: <strong>${totalSat} / 1600</strong>` : `Total SAT: <strong>${totalSat} / 1600</strong>`}
          ${bothOk
            ? ` · ${isMn ? `Математик (70%) + Англи хэл (30%) жигнэсэн ЭЕШ: <strong>~${weightedMathCore} / 800</strong>` : `Weighted EYESH (70% Math + 30% Eng): <strong>~${weightedMathCore} / 800</strong>`}`
            : ''}
        </div>
        <div class="eq-apply-row">
          ${bothOk
            ? `<button type="button" class="btn-primary-gold" style="padding:8px 14px; font-size:12.5px;" onclick="applyEqPairToEyesh(${mathEst}, ${rwEst})">
                ${isMn ? `ЭЕШ-д оруулах (${mathEst} / ${rwEst}) →` : `Apply to EYESH (${mathEst} / ${rwEst}) →`}
              </button>`
            : ''}
          ${mathRow.qualified && !rwRow.qualified
            ? `<button type="button" class="btn-primary-gold" style="padding:8px 14px; font-size:12.5px;" onclick="applyEqToEyesh('core', ${mathEst})">
                ${isMn ? `Математикийг Суурь (70%)-д оруулах (~${mathEst}) →` : `Use Math (~${mathEst}) as Core (70%) →`}
              </button>`
            : ''}
          ${rwRow.qualified && !mathRow.qualified
            ? `<button type="button" class="btn-secondary-sm" onclick="applyEqToEyesh('sec', ${rwEst})">
                ${isMn ? `Англи хэлийг Дагалдах (30%)-д оруулах (~${rwEst}) →` : `Use English (~${rwEst}) as Secondary (30%) →`}
              </button>`
            : ''}
        </div>
      `;
    }

    // Highlight active rows in reference table
    document.querySelectorAll('#eqRefTable tbody tr').forEach(tr => {
      const min = parseFloat(tr.getAttribute('data-min'));
      const max = parseFloat(tr.getAttribute('data-max'));
      let active = false;
      if (eqExam === 'ielts') {
        const rounded = Math.round(eqIelts * 2) / 2;
        active = Number.isFinite(rounded) && rounded >= min && rounded <= max;
      } else {
        const m = Math.round(eqSatMath);
        const r = Math.round(eqSatRw);
        active = (Number.isFinite(m) && m >= min && m <= max) || (Number.isFinite(r) && r >= min && r <= max);
      }
      tr.classList.toggle('eq-row-active', active);
    });
  }

  function renderEqCalcView() {
    const container = document.getElementById('eqCalcContainer');
    if (!container) return;
    const isMn = currentLang === 'mn';
    const tableRows = eqExam === 'ielts' ? DATA.examEquivalency.ielts : DATA.examEquivalency.satSection;

    container.innerHTML = `
      <div class="gpa-toolbar">
        <div class="gpa-input-toggle" role="group" aria-label="${isMn ? 'Шалгалтын төрөл' : 'Exam type'}">
          <button type="button" class="filter-btn ${eqExam === 'ielts' ? 'active' : ''}" onclick="setEqExam('ielts')">
            ${isMn ? '🇬🇧 IELTS (Англи хэл)' : '🇬🇧 IELTS (English)'}
          </button>
          <button type="button" class="filter-btn ${eqExam === 'sat' ? 'active' : ''}" onclick="setEqExam('sat')">
            ${isMn ? '📐 SAT (Математик & Англи хэл)' : '📐 SAT (Math & English)'}
          </button>
        </div>
        <button type="button" class="btn-secondary-sm" onclick="setEqMode('guide')">
          ${isMn ? '📋 Хэрхэн дүйцүүлэх заавар →' : '📋 How to Convert Guide →'}
        </button>
      </div>

      ${
        eqExam === 'ielts'
          ? `<div class="eq-input-panel">
              <div class="gpa-convert-grid">
                <div>
                  <label for="eqIeltsInput" class="manual-section-label">${isMn ? 'Таны IELTS Overall оноо (0.0–9.0)' : 'Your IELTS Overall Band (0.0–9.0)'}</label>
                  <input type="number" id="eqIeltsInput" class="gpa-input num-tabular" min="0" max="9" step="0.5" value="${eqIelts}" oninput="updateEqScore('ielts', this.value)">
                  <input type="range" id="eqIeltsSlider" class="gpa-range" min="4" max="9" step="0.5" value="${Math.max(4, eqIelts)}" oninput="updateEqScore('ielts', this.value)">
                </div>
                <div>
                  <div class="manual-section-label">${isMn ? 'Түгээмэл IELTS оноо сонгох' : 'Quick IELTS Presets'}</div>
                  <div class="preset-row" style="margin-bottom:6px;">
                    ${[5.0, 5.5, 6.0, 6.5, 7.0, 7.5, 8.0]
                      .map(
                        v => `<button type="button" class="preset-pill num-tabular" onclick="applyIeltsPreset(${v})">${v.toFixed(1)}</button>`
                      )
                      .join('')}
                  </div>
                  <p style="font-size:12px; color:#64748b;">
                    ${isMn
                      ? 'IELTS оноо нь ЭЕШ-ын Англи хэлний хичээлд дүйцнэ (5.0+ шаардлагатай).'
                      : 'IELTS converts to the EYESH English exam (minimum 5.0 band required).'}
                  </p>
                </div>
              </div>
            </div>`
          : `<div class="eq-input-panel">
              <div class="gpa-convert-grid">
                <div>
                  <label for="eqSatMathInput" class="manual-section-label">${isMn ? 'SAT Math (Математик: 200–800)' : 'SAT Math Section (200–800)'}</label>
                  <input type="number" id="eqSatMathInput" class="gpa-input num-tabular" min="200" max="800" step="10" value="${eqSatMath}" oninput="updateEqScore('satMath', this.value)">
                  <div class="preset-row" style="margin-top:8px; margin-bottom:0;">
                    <span class="preset-lbl">${isMn ? 'Жишиг:' : 'Presets:'}</span>
                    ${[520, 600, 660, 720, 780]
                      .map(v => `<button type="button" class="preset-pill num-tabular" onclick="applySatPreset('satMath', ${v})">${v}</button>`)
                      .join('')}
                  </div>
                </div>
                <div>
                  <label for="eqSatRwInput" class="manual-section-label">${isMn ? 'SAT Reading & Writing (Англи хэл: 200–800)' : 'SAT Reading & Writing (200–800)'}</label>
                  <input type="number" id="eqSatRwInput" class="gpa-input num-tabular" min="200" max="800" step="10" value="${eqSatRw}" oninput="updateEqScore('satRw', this.value)">
                  <div class="preset-row" style="margin-top:8px; margin-bottom:0;">
                    <span class="preset-lbl">${isMn ? 'Жишиг:' : 'Presets:'}</span>
                    ${[520, 580, 640, 700, 760]
                      .map(v => `<button type="button" class="preset-pill num-tabular" onclick="applySatPreset('satRw', ${v})">${v}</button>`)
                      .join('')}
                  </div>
                </div>
              </div>
            </div>`
      }

      <div class="gpa-result-card" id="eqResultOutput" aria-live="polite"></div>

      <div style="margin-top:20px;">
        <div class="manual-section-label">
          ${eqExam === 'ielts'
            ? (isMn ? '📊 IELTS → ЭЕШ Англи хэл дүйцүүлэлтийн жишиг хүснэгт' : '📊 IELTS → EYESH English Equivalency Reference Table')
            : (isMn ? '📊 SAT (Хэсэг тус бүр) → ЭЕШ дүйцүүлэлтийн жишиг хүснэгт' : '📊 SAT Section → EYESH Equivalency Reference Table')}
        </div>
        <div class="table-wrap">
          <table class="academic-table eq-ref-table" id="eqRefTable">
            <thead>
              <tr>
                <th>${eqExam === 'ielts' ? (isMn ? 'IELTS Оноо' : 'IELTS Band') : (isMn ? 'SAT Хэсгийн Оноо' : 'SAT Section')}</th>
                <th>${isMn ? 'БҮТ Үсгэн Үнэлгээ' : 'EEC Grade'}</th>
                <th>${isMn ? 'Гүйцэтгэлийн %' : 'Performance %'}</th>
                <th>${isMn ? 'Жишиг ЭЕШ (200–800)' : 'Est. EYESH (200–800)'}</th>
              </tr>
            </thead>
            <tbody>
              ${tableRows
                .map(
                  r => `
                <tr data-min="${r.min}" data-max="${r.max}">
                  <td><strong class="num-tabular">${escapeHtml(r.label)}</strong></td>
                  <td><span class="${r.qualified ? 'b-green' : 'b-red'}">${escapeHtml(r.grade)}</span></td>
                  <td class="num-tabular">${escapeHtml(r.pct)}</td>
                  <td class="num-tabular"><strong>${r.qualified ? `${r.eyeshMin}–${r.eyeshMax}` : (isMn ? 'Дүйцэхгүй' : 'Not eligible')}</strong></td>
                </tr>
              `
                )
                .join('')}
            </tbody>
          </table>
        </div>
        <p style="font-size:12px; color:#64748b; margin-top:8px;">
          ${isMn
            ? 'Тайлбар: БҮТ нь үсгэн үнэлгээ ба гүйцэтгэлийн хувийг тухайн жилийн шалгуулагчдын амжилтын чанарын индексээр 200–800 хэмжээст оноонд шилжүүлдэг тул жишиг оноо ±15–25 оноогоор хэлбэлзэж болно. Нарийн утгыг eec.mn дээрээс шалгана уу.'
            : 'Note: EEC converts the official letter grade and performance percentage into a 200–800 scaled score each year based on national cohort distribution, so scaled estimates may vary slightly. Verify exact values on eec.mn.'}
        </p>
      </div>
    `;

    renderEqResultOutput();
  }

  function renderEqGuideView() {
    const container = document.getElementById('eqGuideContainer');
    if (!container) return;
    const isMn = currentLang === 'mn';
    const eq = DATA.examEquivalency;
    const steps = isMn ? eq.steps_mn : eq.steps_en;
    const docs = isMn ? eq.docs_mn : eq.docs_en;
    const tips = isMn ? eq.tips_mn : eq.tips_en;

    container.innerHTML = `
      <div class="gpa-toolbar">
        <div>
          <strong style="color:#0b2447; font-size:15px;">
            ${isMn ? '📋 Олон улсын шалгалтын оноог ЭЕШ-д хэрхэн дүйцүүлэх вэ?' : '📋 How to Convert IELTS / SAT Scores to EYESH'}
          </strong>
        </div>
        <button type="button" class="btn-secondary-sm" onclick="setEqMode('calc')">
          ${isMn ? '← Оноо шалгагч руу буцах' : '← Back to Score Checker'}
        </button>
      </div>

      <h4 class="guide-sub-h" style="margin-top:0;">${isMn ? '1. БҮТ (eec.mn)-ээр дүйцүүлэх 5 алхам' : '1. 5 Steps to Submit via EEC (eec.mn)'}</h4>
      <div class="step-list" style="grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));">
        ${steps
          .map(
            s => `
          <div class="step-card">
            <span class="step-time">${escapeHtml(s.time)}</span>
            <h5>${escapeHtml(s.t)}</h5>
            <p>${escapeHtml(s.d)}</p>
          </div>
        `
          )
          .join('')}
      </div>

      <div class="doc-checklist">
        <div class="doc-checklist-head">
          <h4 class="guide-sub-h" style="margin:0;">${isMn ? '2. Бүрдүүлэх бичиг баримтын чек-лист' : '2. Required Document Checklist'}</h4>
          <span class="doc-progress-pill num-tabular">${eqDocChecks.length} / ${docs.length}</span>
        </div>
        <ul class="doc-check-list">
          ${docs
            .map((d, idx) => {
              const checked = eqDocChecks.includes(idx);
              return `
                <li>
                  <label class="doc-check-label ${checked ? 'checked' : ''}">
                    <input type="checkbox" ${checked ? 'checked' : ''} onchange="toggleEqDoc(${idx})">
                    <span>${escapeHtml(d)}</span>
                  </label>
                </li>
              `;
            })
            .join('')}
        </ul>
      </div>

      <h4 class="guide-sub-h">${isMn ? '3. Зөвлөгөө ба Анхаарах зүйлс' : '3. Practical Tips & Pitfalls to Avoid'}</h4>
      <div class="eq-tips-grid">
        ${tips
          .map(
            (tip, i) => `
          <div class="eq-tip-card">
            <span class="eq-tip-num">0${i + 1}</span>
            <p>${escapeHtml(tip)}</p>
          </div>
        `
          )
          .join('')}
      </div>
    `;
  }

  function renderEquivalencySection() {
    renderEqCalcView();
    renderEqGuideView();
    renderEqRulesSidebar();
    window.setEqMode(eqMode);
  }

  window.setEqMode = function (mode) {
    if (mode !== 'calc' && mode !== 'guide') return;
    eqMode = mode;
    safeStorageSet(STORAGE_KEYS.eqMode, mode);

    const calcBtn = document.getElementById('eq-mode-calc');
    const guideBtn = document.getElementById('eq-mode-guide');
    const calcBox = document.getElementById('eqCalcContainer');
    const guideBox = document.getElementById('eqGuideContainer');

    if (calcBtn && guideBtn) {
      calcBtn.classList.toggle('active', mode === 'calc');
      calcBtn.setAttribute('aria-selected', String(mode === 'calc'));
      guideBtn.classList.toggle('active', mode === 'guide');
      guideBtn.setAttribute('aria-selected', String(mode === 'guide'));
    }

    if (calcBox && guideBox) {
      calcBox.hidden = mode !== 'calc';
      guideBox.hidden = mode !== 'guide';
    }
  };

  window.setEqExam = function (exam) {
    if (exam !== 'ielts' && exam !== 'sat') return;
    eqExam = exam;
    safeStorageSet(STORAGE_KEYS.eqExam, exam);
    renderEqCalcView();
  };

  window.updateEqScore = function (field, val) {
    const num = parseFloat(val);
    if (field === 'ielts') {
      eqIelts = num;
      if (Number.isFinite(num) && num >= 0 && num <= 9) {
        safeStorageSet(STORAGE_KEYS.eqIelts, String(num));
        const input = document.getElementById('eqIeltsInput');
        const slider = document.getElementById('eqIeltsSlider');
        if (input && document.activeElement !== input) input.value = num;
        if (slider && document.activeElement !== slider) slider.value = Math.max(4, num);
      }
    } else if (field === 'satMath') {
      eqSatMath = num;
      if (Number.isFinite(num) && num >= 200 && num <= 800) {
        safeStorageSet(STORAGE_KEYS.eqSatMath, String(Math.round(num)));
      }
    } else if (field === 'satRw') {
      eqSatRw = num;
      if (Number.isFinite(num) && num >= 200 && num <= 800) {
        safeStorageSet(STORAGE_KEYS.eqSatRw, String(Math.round(num)));
      }
    }
    renderEqResultOutput();
  };

  window.applyIeltsPreset = function (val) {
    eqIelts = val;
    safeStorageSet(STORAGE_KEYS.eqIelts, String(val));
    const input = document.getElementById('eqIeltsInput');
    const slider = document.getElementById('eqIeltsSlider');
    if (input) input.value = val;
    if (slider) slider.value = Math.max(4, val);
    renderEqResultOutput();
  };

  window.applySatPreset = function (field, val) {
    if (field === 'satMath') {
      eqSatMath = val;
      safeStorageSet(STORAGE_KEYS.eqSatMath, String(val));
      const input = document.getElementById('eqSatMathInput');
      if (input) input.value = val;
    } else {
      eqSatRw = val;
      safeStorageSet(STORAGE_KEYS.eqSatRw, String(val));
      const input = document.getElementById('eqSatRwInput');
      if (input) input.value = val;
    }
    renderEqResultOutput();
  };

  window.toggleEqDoc = function (idx) {
    if (eqDocChecks.includes(idx)) {
      eqDocChecks = eqDocChecks.filter(i => i !== idx);
    } else {
      eqDocChecks.push(idx);
    }
    safeStorageSet(STORAGE_KEYS.eqDocs, JSON.stringify(eqDocChecks));
    renderEqGuideView();
  };

  window.applyEqToEyesh = function (slot, score) {
    const id = slot === 'sec' ? 'secScore' : 'coreScore';
    const el = document.getElementById(id);
    if (el) el.value = Math.round(score);
    window.calcEyesh();
    window.switchMainTab('home');
  };

  window.applyEqPairToEyesh = function (coreVal, secVal) {
    document.getElementById('coreScore').value = Math.round(coreVal);
    document.getElementById('secScore').value = Math.round(secVal);
    window.calcEyesh();
    window.switchMainTab('home');
  };

  // Back-to-top visibility on scroll
  function handleScroll() {
    const scrollY = window.scrollY || window.pageYOffset;
    const backBtn = document.getElementById('backToTopBtn');
    if (backBtn) {
      backBtn.classList.toggle('visible', scrollY > 420);
    }
  }

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      if (document.getElementById('modalBackdrop').classList.contains('open')) {
        window.closeModal();
      } else if (document.activeElement && document.activeElement.id === 'searchInput') {
        window.clearSearch();
      }
    }
  });

  window.addEventListener('hashchange', () => {
    const hashTab = (window.location.hash || '').replace(/^#/, '');
    if (VALID_MAIN_TABS.includes(hashTab) && hashTab !== activeMainTab) {
      window.switchMainTab(hashTab, { skipHash: true });
    }
  });

  window.addEventListener('scroll', handleScroll, { passive: true });

  // Restore saved EYESH inputs before initial render
  const savedCore = safeStorageGet(STORAGE_KEYS.core, '');
  const savedSec = safeStorageGet(STORAGE_KEYS.sec, '');
  if (savedCore) document.getElementById('coreScore').value = savedCore;
  if (savedSec) document.getElementById('secScore').value = savedSec;

  window.setLang(currentLang);
  window.switchMainTab(activeMainTab, { skipHash: true, skipScroll: true });
  handleScroll();
})();