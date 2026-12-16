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
    compare: 'eduguide_compare'
  };

  const VALID_MAIN_TABS = ['start', 'home', 'quiz', 'guides', 'universities', 'majors'];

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
    renderCompareTray();
    window.calcEyesh();
    window.handleSearch();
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