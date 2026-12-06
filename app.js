(function () {
  const DATA = window.EDUGUIDE_DATA;
  const STORAGE_KEYS = {
    lang: 'eduguide_lang',
    guide: 'eduguide_guide',
    guideFilter: 'eduguide_guide_filter',
    docChecks: 'eduguide_doc_checks',
    core: 'eduguide_core',
    sec: 'eduguide_sec',
    riasec: 'eduguide_riasec',
    uniFilter: 'eduguide_uni_filter',
    uniSort: 'eduguide_uni_sort',
    compare: 'eduguide_compare'
  };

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

  let currentLang = safeStorageGet(STORAGE_KEYS.lang, 'mn');
  if (currentLang !== 'mn' && currentLang !== 'en') currentLang = 'mn';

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
  };

  window.prevRiasec = function () {
    if (quizStep > 0) {
      quizStep--;
      saveRiasecState();
      renderRiasecQuiz();
    }
  };

  window.resetRiasec = function () {
    quizStep = 0;
    riasecAnswers = new Array(totalQuestions).fill(null);
    saveRiasecState();
    renderRiasecQuiz();
  };

  window.applyScorePreset = function (coreVal, secVal) {
    document.getElementById('coreScore').value = coreVal;
    document.getElementById('secScore').value = secVal;
    window.calcEyesh();
  };

  window.filterAndJumpEligible = function () {
    window.calcEyesh();
    window.setUniFilter('eligible');
    document.getElementById('universities-sec').scrollIntoView({ behavior: 'smooth' });
  };

  window.calcEyesh = function () {
    const state = getEyeshState();
    safeStorageSet(STORAGE_KEYS.core, document.getElementById('coreScore').value);
    safeStorageSet(STORAGE_KEYS.sec, document.getElementById('secScore').value);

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
  };

  window.clearCompare = function () {
    compareIds = [];
    safeStorageSet(STORAGE_KEYS.compare, JSON.stringify(compareIds));
    renderCompareTray();
    renderUniversities();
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
    pulseTarget('uni-' + id);
  };

  window.jumpToMajor = function (id) {
    pulseTarget('major-' + id);
  };

  window.jumpToGuide = function (k) {
    if (guideFilter !== 'all') {
      guideFilter = 'all';
      safeStorageSet(STORAGE_KEYS.guideFilter, 'all');
    }
    window.selectGuide(k);
    document.getElementById('guides-sec').scrollIntoView({ behavior: 'smooth' });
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

    renderRiasecQuiz();
    renderGuides();
    renderUniFilters();
    renderMajors();
    renderCompareTray();
    window.calcEyesh();
    window.handleSearch();
  };

  // Scroll-spy & back-to-top visibility
  function handleScroll() {
    const scrollY = window.scrollY || window.pageYOffset;
    const backBtn = document.getElementById('backToTopBtn');
    if (backBtn) {
      backBtn.classList.toggle('visible', scrollY > 420);
    }

    const sectionIds = ['quiz-sec', 'guides-sec', 'universities-sec', 'majors-sec'];
    let currentSection = '';
    for (const id of sectionIds) {
      const el = document.getElementById(id);
      if (el && el.getBoundingClientRect().top <= 160) {
        currentSection = id;
      }
    }

    document.querySelectorAll('.desktop-nav a[data-nav]').forEach(link => {
      link.classList.toggle('active-link', link.getAttribute('data-nav') === currentSection);
    });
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

  window.addEventListener('scroll', handleScroll, { passive: true });

  // Restore saved EYESH inputs before initial render
  const savedCore = safeStorageGet(STORAGE_KEYS.core, '');
  const savedSec = safeStorageGet(STORAGE_KEYS.sec, '');
  if (savedCore) document.getElementById('coreScore').value = savedCore;
  if (savedSec) document.getElementById('secScore').value = savedSec;

  window.setLang(currentLang);
  handleScroll();
})();
