// ============================================================
// RiskType — Main Application Controller
// ============================================================

(function () {
  'use strict';

  // App State
  const state = {
    currentScreen: 'home',
    previousScreen: 'home',
    quizIndex: 0,
    answers: new Array(QUIZ_QUESTIONS.length).fill(null),
    computedType: 'P-W-U',
    miniQuizScore: 0,
    monthlyExpense: 50000,
    expenseRatio: 'balanced50',
    emergencyFund: 100000,
    dependents: 'single',
    existingCoverage: ['social'],
    lastResult: null
  };

  // DOM Elements
  const els = {
    topbar: document.getElementById('app-topbar'),
    topbarTitle: document.getElementById('topbar-title'),
    btnTopbarBack: document.getElementById('btn-topbar-back'),
    btnTopbarHome: document.getElementById('btn-topbar-home'),

    screens: {
      home: document.getElementById('screen-home'),
      encyclopedia: document.getElementById('screen-encyclopedia'),
      quiz: document.getElementById('screen-quiz'),
      gap: document.getElementById('screen-gap'),
      result: document.getElementById('screen-result')
    },

    btnStartQuiz: document.getElementById('btn-start-quiz'),
    btnOpenEncyclopedia: document.getElementById('btn-open-encyclopedia'),

    axesInfoList: document.getElementById('axes-info-list'),
    characterEncyclopediaGrid: document.getElementById('character-encyclopedia-grid'),
    btnEncyclopediaStart: document.getElementById('btn-encyclopedia-start'),

    quizAxisLabel: document.getElementById('quiz-axis-label'),
    quizCounter: document.getElementById('quiz-counter'),
    quizProgressFill: document.getElementById('quiz-progress-fill'),
    quizQBadge: document.getElementById('quiz-q-badge'),
    quizQuestionText: document.getElementById('quiz-question-text'),
    quizOptions: document.getElementById('quiz-options'),
    btnQuizPrev: document.getElementById('btn-quiz-prev'),

    gapForm: document.getElementById('gap-form'),
    sliderExpense: document.getElementById('slider-expense'),
    valExpense: document.getElementById('val-expense'),
    expenseRatioGroup: document.getElementById('expense-ratio-group'),
    sliderFund: document.getElementById('slider-fund'),
    valFund: document.getElementById('val-fund'),
    dependentsGroup: document.getElementById('dependents-group'),
    coverageList: document.getElementById('coverage-list'),

    resTypeCode: document.getElementById('res-type-code'),
    resCharacterStage: document.getElementById('res-character-stage'),
    resCharName: document.getElementById('res-char-name'),
    resCharOutfit: document.getElementById('res-char-outfit'),
    resCharQuote: document.getElementById('res-char-quote'),
    resCharSummary: document.getElementById('res-char-summary'),
    resTypeBreakdown: document.getElementById('res-type-breakdown'),
    resMiniquizBox: document.getElementById('res-miniquiz-box'),
    resDiamondChart: document.getElementById('res-diamond-chart'),
    resDiamondScores: document.getElementById('res-diamond-scores'),
    resTotalGapBanner: document.getElementById('res-total-gap-banner'),
    resGapBreakdown: document.getElementById('res-gap-breakdown'),
    resBlindspot: document.getElementById('res-blindspot'),
    resRecommendations: document.getElementById('res-recommendations'),

    btnShareResult: document.getElementById('btn-share-result'),
    btnResultEncyclopedia: document.getElementById('btn-result-encyclopedia'),
    btnRetakeQuiz: document.getElementById('btn-retake-quiz'),

    charModal: document.getElementById('char-modal'),
    modalCharBody: document.getElementById('modal-char-body'),
    btnModalClose: document.getElementById('btn-modal-close'),

    btnOpenMethodology: document.getElementById('btn-open-methodology'),
    methodologyModal: document.getElementById('methodology-modal'),
    btnMethodologyClose: document.getElementById('btn-methodology-close'),

    btnAudioToggle: document.getElementById('btn-audio-toggle'),
    audioIconOn: document.getElementById('audio-icon-on'),
    audioIconOff: document.getElementById('audio-icon-off'),
    audioLabel: document.getElementById('audio-label'),

    toast: document.getElementById('toast')
  };

  // ============================================================
  // Helpers
  // ============================================================
  function formatBaht(num) {
    return Number(num || 0).toLocaleString('th-TH');
  }

  function createSpriteHTML(charObj) {
    return `<img src="assets/char-${charObj.code}.png?v=4" alt="${charObj.name}" class="char-img" />`;
  }

  let toastTimer = null;
  function showToast(message) {
    els.toast.textContent = message;
    els.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      els.toast.hidden = true;
    }, 2400);
  }

  // ============================================================
  // Navigation
  // ============================================================
  const SCREEN_TITLES = {
    home: '',
    encyclopedia: 'คลัง 8 Type',
    quiz: 'แบบทดสอบ',
    gap: 'Protection Gap',
    result: 'ผลลัพธ์'
  };

  function navigateTo(screenName) {
    if (state.currentScreen !== screenName) {
      state.previousScreen = state.currentScreen;
    }
    state.currentScreen = screenName;

    Object.keys(els.screens).forEach((key) => {
      els.screens[key].classList.toggle('active', key === screenName);
    });

    els.topbar.hidden = (screenName === 'home');
    els.topbarTitle.textContent = SCREEN_TITLES[screenName] || 'RiskType';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // ============================================================
  // Render Encyclopedia (3 Axes + 8 Characters)
  // ============================================================
  function renderEncyclopedia() {
    els.axesInfoList.innerHTML = AXES_INFO.map((axis) => `
      <div class="axis-info-card">
        <div class="axis-info-header">
          <span class="axis-info-title">${axis.number} · ${axis.title}</span>
          <span class="axis-pair-badge">${axis.pair}</span>
        </div>
        ${axis.options.map((opt, idx) => `
          <div class="axis-option-row">
            <span class="axis-letter-pill ${idx === 1 ? 'alt' : ''}">${opt.code}</span>
            <div>
              <strong>${opt.name}:</strong> ${opt.desc}
            </div>
          </div>
        `).join('')}
      </div>
    `).join('');

    els.characterEncyclopediaGrid.innerHTML = CHARACTER_ORDER.map((code) => {
      const ch = CHARACTERS[code];
      const isShop = code.startsWith('S');
      return `
        <article class="char-card" data-char="${code}" tabindex="0" role="button" aria-label="${ch.name} รหัส ${ch.code}">
          <span class="char-card-code ${isShop ? 'is-shop' : ''}">${ch.code}</span>
          <div class="char-card-sprite-box">
            ${createSpriteHTML(ch)}
          </div>
          <div class="char-card-name">${ch.name}</div>
          <div class="char-card-quote">${ch.quote}</div>
          <span class="char-card-outfit">${ch.outfit}</span>
        </article>
      `;
    }).join('');

    els.characterEncyclopediaGrid.querySelectorAll('.char-card').forEach((card) => {
      const open = () => openCharacterModal(card.dataset.char);
      card.addEventListener('click', open);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          open();
        }
      });
    });
  }

  function openCharacterModal(code) {
    const ch = CHARACTERS[code];
    if (!ch) return;
    const parts = code.split('-').map((letter) => AXIS_CODE_LABELS[letter]);

    els.modalCharBody.innerHTML = `
      <div class="modal-char-header">
        <div class="result-type-badge" style="margin:0 0 10px; font-size:1rem;">${ch.code}</div>
        <div class="modal-sprite-wrap">
          ${createSpriteHTML(ch)}
        </div>
        <h3 id="modal-char-name" style="font-size:1.45rem; color:var(--oic-blue);">${ch.name}</h3>
        <div class="result-char-outfit" style="margin-top:4px;">ลุคเอกลักษณ์: ${ch.outfit}</div>
        <blockquote class="result-char-quote" style="font-size:0.98rem; margin-top:8px;">${ch.quote}</blockquote>
      </div>
      <p style="font-size:0.88rem; color:var(--ink); margin-bottom:12px;">${ch.summary}</p>
      <div class="type-breakdown-list" style="margin-bottom:12px;">
        ${parts.map((p) => `
          <div class="breakdown-pill-row" style="padding:8px 10px;">
            <span class="breakdown-code" style="width:32px; height:32px; font-size:1rem;">${p.code}</span>
            <div class="breakdown-content">
              <strong style="font-size:0.9rem;">${p.label}</strong>
              <span style="font-size:0.78rem;">${p.detail}</span>
            </div>
          </div>
        `).join('')}
      </div>
      <div class="blindspot-alert" style="margin-bottom:0; font-size:0.82rem;">
        <strong>จุดบอดที่ต้องระวัง:</strong> ${ch.blindSpot}
      </div>
    `;
    els.charModal.hidden = false;
  }

  function closeCharacterModal() {
    els.charModal.hidden = true;
  }

  // ============================================================
  // Quiz Flow (9 Questions)
  // ============================================================
  function startQuiz() {
    state.quizIndex = 0;
    state.answers = new Array(QUIZ_QUESTIONS.length).fill(null);
    renderQuizQuestion();
    navigateTo('quiz');
  }

  function renderQuizQuestion() {
    const q = QUIZ_QUESTIONS[state.quizIndex];
    const total = QUIZ_QUESTIONS.length;
    const progressPct = Math.round(((state.quizIndex + 1) / total) * 100);

    els.quizAxisLabel.textContent = q.axisLabel;
    els.quizCounter.textContent = `ข้อ ${state.quizIndex + 1} / ${total}`;
    els.quizProgressFill.style.width = `${progressPct}%`;
    els.quizQBadge.textContent = `Q${q.id}`;
    els.quizQuestionText.textContent = q.scenario;
    els.btnQuizPrev.disabled = (state.quizIndex === 0);

    const savedVal = state.answers[state.quizIndex];

    els.quizOptions.innerHTML = q.options.map((opt, idx) => `
      <button type="button" class="quiz-option-btn ${savedVal === opt.value ? 'selected' : ''}" data-idx="${idx}">
        <span class="option-letter">${opt.badge}</span>
        <span>${opt.text}</span>
      </button>
    `).join('');

    els.quizOptions.querySelectorAll('.quiz-option-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const chosenOpt = q.options[Number(btn.dataset.idx)];
        state.answers[state.quizIndex] = chosenOpt.value;

        // Visual selection feedback
        els.quizOptions.querySelectorAll('.quiz-option-btn').forEach((b) => b.classList.remove('selected'));
        btn.classList.add('selected');

        setTimeout(() => {
          if (state.quizIndex < total - 1) {
            state.quizIndex += 1;
            renderQuizQuestion();
          } else {
            computePersonalityType();
            navigateTo('gap');
          }
        }, 200);
      });
    });
  }

  function computePersonalityType() {
    // Axis 1: Q0..Q2 (P vs S)
    const pCount = state.answers.slice(0, 3).filter((v) => v === 'P').length;
    const axis1 = pCount >= 2 ? 'P' : 'S';

    // Axis 2: Q3..Q5 (W vs N)
    const wCount = state.answers.slice(3, 6).filter((v) => v === 'W').length;
    const axis2 = wCount >= 2 ? 'W' : 'N';

    // Axis 3: Q6..Q8 (K vs U — mini-quiz correct >= 2 => K)
    const kCount = state.answers.slice(6, 9).filter((v) => v === 'K').length;
    const axis3 = kCount >= 2 ? 'K' : 'U';

    state.miniQuizScore = kCount;
    state.computedType = `${axis1}-${axis2}-${axis3}`;
  }

  // ============================================================
  // Protection Gap Form (5 Questions)
  // ============================================================
  function formatSliderDisplay(val, maxVal) {
    return val >= maxVal ? `${formatBaht(val)}+` : formatBaht(val);
  }

  function renderPillGroup(container, options, selectedId, onSelect) {
    container.innerHTML = options.map((opt) => {
      const isActive = opt.id === selectedId;
      return `
        <button type="button" class="pill-btn ${isActive ? 'active' : ''}" data-id="${opt.id}" role="radio" aria-checked="${isActive}">
          <span class="pill-radio-dot"></span>
          <span>${opt.label}</span>
        </button>
      `;
    }).join('');

    container.querySelectorAll('.pill-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        onSelect(btn.dataset.id);
      });
    });
  }

  function initGapForm() {
    // Render Q2 Pill Buttons (Expense Ratio)
    const drawRatioPills = () => {
      renderPillGroup(els.expenseRatioGroup, EXPENSE_RATIO_OPTIONS, state.expenseRatio, (id) => {
        state.expenseRatio = id;
        drawRatioPills();
      });
    };
    drawRatioPills();

    // Render Q4 Pill Buttons (Dependents & Financial Burden)
    const drawDependentsPills = () => {
      renderPillGroup(els.dependentsGroup, DEPENDENTS_OPTIONS, state.dependents, (id) => {
        state.dependents = id;
        drawDependentsPills();
      });
    };
    drawDependentsPills();

    // Render Q5 Coverage Multi-Select Options
    renderCoverageOptions();

    // Q1: Expense slider (10,000 - 500,000+)
    els.sliderExpense.addEventListener('input', () => {
      state.monthlyExpense = Number(els.sliderExpense.value);
      els.valExpense.textContent = formatSliderDisplay(state.monthlyExpense, 500000);
      syncPresetChips('expense', state.monthlyExpense);
    });

    // Q3: Fund slider (0 - 2,000,000+)
    els.sliderFund.addEventListener('input', () => {
      state.emergencyFund = Number(els.sliderFund.value);
      els.valFund.textContent = formatSliderDisplay(state.emergencyFund, 2000000);
      syncPresetChips('fund', state.emergencyFund);
    });

    // Preset chips
    document.querySelectorAll('.preset-chips').forEach((group) => {
      const target = group.dataset.target;
      group.querySelectorAll('.chip').forEach((chip) => {
        chip.addEventListener('click', () => {
          const val = Number(chip.dataset.value);
          if (target === 'expense') {
            state.monthlyExpense = val;
            els.sliderExpense.value = val;
            els.valExpense.textContent = formatSliderDisplay(val, 500000);
          } else if (target === 'fund') {
            state.emergencyFund = val;
            els.sliderFund.value = val;
            els.valFund.textContent = formatSliderDisplay(val, 2000000);
          }
          syncPresetChips(target, val);
        });
      });
    });

    // Submit form -> Calculate & Show Result
    els.gapForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const result = calculateProtectionGap({
        typeCode: state.computedType,
        monthlyExpense: state.monthlyExpense,
        expenseRatio: state.expenseRatio,
        emergencyFund: state.emergencyFund,
        dependents: state.dependents,
        existingCoverage: state.existingCoverage,
        miniQuizScore: state.miniQuizScore
      });
      state.lastResult = result;
      renderResultScreen(result);
      navigateTo('result');
    });
  }

  function syncPresetChips(target, currentVal) {
    const group = document.querySelector(`.preset-chips[data-target="${target}"]`);
    if (!group) return;
    group.querySelectorAll('.chip').forEach((chip) => {
      chip.classList.toggle('active', Number(chip.dataset.value) === currentVal);
    });
  }

  function renderCoverageOptions() {
    els.coverageList.innerHTML = COVERAGE_OPTIONS.map((opt) => {
      const isChecked = state.existingCoverage.includes(opt.id);
      return `
        <div class="coverage-item ${isChecked ? 'checked' : ''}" data-id="${opt.id}" role="checkbox" aria-checked="${isChecked}" tabindex="0">
          <span class="coverage-checkbox">${isChecked ? '✓' : ''}</span>
          <div class="coverage-text">
            <span class="coverage-label">${opt.label}</span>
            <span class="coverage-sub">${opt.sublabel}</span>
          </div>
        </div>
      `;
    }).join('');

    els.coverageList.querySelectorAll('.coverage-item').forEach((item) => {
      const toggle = () => {
        const id = item.dataset.id;
        if (id === 'none') {
          state.existingCoverage = ['none'];
        } else {
          // Remove 'none' if another coverage is selected
          let next = state.existingCoverage.filter((c) => c !== 'none');
          if (next.includes(id)) {
            next = next.filter((c) => c !== id);
          } else {
            next.push(id);
          }
          if (next.length === 0) {
            next = ['none'];
          }
          state.existingCoverage = next;
        }
        renderCoverageOptions();
      };

      item.addEventListener('click', toggle);
      item.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          toggle();
        }
      });
    });
  }

  // ============================================================
  // Diamond Radar Chart SVG Builder (กราฟรูปเพชร 4 มิติ)
  // ============================================================
  function buildDiamondChartSVG(scores) {
    const cx = 170;
    const cy = 148;
    const maxR = 96;

    // 4 Diamond vertices: Top (Emergency), Right (Health), Bottom (Shop), Left (Literacy)
    const levels = [0.25, 0.5, 0.75, 1.0];
    const gridPolygons = levels.map((lvl) => {
      const r = maxR * lvl;
      const pts = [
        `${cx},${cy - r}`,
        `${cx + r},${cy}`,
        `${cx},${cy + r}`,
        `${cx - r},${cy}`
      ].join(' ');
      return `<polygon points="${pts}" fill="${lvl === 1 ? '#FFFDE6' : 'none'}" stroke="#5E7B9B" stroke-opacity="${lvl === 1 ? '0.65' : '0.28'}" stroke-width="${lvl === 1 ? '2' : '1.3'}" stroke-dasharray="${lvl === 1 ? 'none' : '4 3'}" />`;
    }).join('');

    // Data polygon coordinates (min visual radius 12% so diamond stays legible)
    const norm = (val) => Math.max(0.12, Math.min(1, val / 100));
    const rTop = maxR * norm(scores.emergency);
    const rRight = maxR * norm(scores.health);
    const rBottom = maxR * norm(scores.shop);
    const rLeft = maxR * norm(scores.literacy);

    const dataPts = [
      { x: cx, y: cy - rTop },
      { x: cx + rRight, y: cy },
      { x: cx, y: cy + rBottom },
      { x: cx - rLeft, y: cy }
    ];
    const dataPolygonStr = dataPts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');

    return `
      <svg viewBox="0 0 340 296" role="img" aria-label="กราฟรูปเพชรแสดงระดับความพร้อม 4 มิติ">
        <!-- Concentric Diamonds -->
        ${gridPolygons}

        <!-- Cross Axes -->
        <line x1="${cx}" y1="${cy - maxR}" x2="${cx}" y2="${cy + maxR}" stroke="#5E7B9B" stroke-opacity="0.32" stroke-width="1.4" />
        <line x1="${cx - maxR}" y1="${cy}" x2="${cx + maxR}" y2="${cy}" stroke="#5E7B9B" stroke-opacity="0.32" stroke-width="1.4" />

        <!-- Data Diamond Area -->
        <polygon points="${dataPolygonStr}" fill="rgba(18, 77, 129, 0.24)" stroke="#124D81" stroke-width="3" stroke-linejoin="round" />

        <!-- Vertices -->
        ${dataPts.map((p) => `
          <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="6" fill="#EF8160" stroke="#FFFFFF" stroke-width="2.2" />
        `).join('')}

        <!-- Center Overall Badge -->
        <rect x="${cx - 32}" y="${cy - 15}" width="64" height="30" rx="12" fill="#EF8160" stroke="#FFFFFF" stroke-width="2" />
        <text x="${cx}" y="${cy + 5}" text-anchor="middle" font-family="Prompt, sans-serif" font-weight="700" font-size="13" fill="#FFFFFF">${scores.overall}%</text>

        <!-- Axis Labels -->
        <text x="${cx}" y="22" text-anchor="middle" font-family="Prompt, sans-serif" font-weight="600" font-size="12.5" fill="#124D81">เงินสำรองฉุกเฉิน</text>
        <text x="${cx}" y="39" text-anchor="middle" font-family="Prompt, sans-serif" font-weight="700" font-size="12" fill="#EF8160">${scores.emergency}%</text>

        <text x="334" y="${cy - 4}" text-anchor="end" font-family="Prompt, sans-serif" font-weight="600" font-size="12" fill="#124D81">สุขภาพ</text>
        <text x="334" y="${cy + 13}" text-anchor="end" font-family="Prompt, sans-serif" font-weight="700" font-size="12" fill="#EF8160">${scores.health}%</text>

        <text x="${cx}" y="268" text-anchor="middle" font-family="Prompt, sans-serif" font-weight="600" font-size="12.5" fill="#124D81">เกราะร้านค้า &amp; สต๊อก</text>
        <text x="${cx}" y="285" text-anchor="middle" font-family="Prompt, sans-serif" font-weight="700" font-size="12" fill="#EF8160">${scores.shop}%</text>

        <text x="6" y="${cy - 4}" text-anchor="start" font-family="Prompt, sans-serif" font-weight="600" font-size="12" fill="#124D81">ความรู้</text>
        <text x="6" y="${cy + 13}" text-anchor="start" font-family="Prompt, sans-serif" font-weight="700" font-size="12" fill="#EF8160">${scores.literacy}%</text>
      </svg>
    `;
  }

  // ============================================================
  // Render Result Screen
  // ============================================================
  function renderResultScreen(res) {
    const ch = CHARACTERS[res.typeCode];
    const [a1, a2, a3] = res.typeCode.split('-');

    // 1. Centered Character Hero
    els.resTypeCode.textContent = ch.code;
    els.resCharacterStage.innerHTML = createSpriteHTML(ch);
    els.resCharName.textContent = ch.name;
    els.resCharOutfit.textContent = `ลุคเอกลักษณ์: ${ch.outfit}`;
    els.resCharQuote.textContent = ch.quote;
    els.resCharSummary.textContent = ch.summary;

    // 2. Type Breakdown (P/S, W/N, K/U)
    const breakdownItems = [a1, a2, a3].map((letter) => AXIS_CODE_LABELS[letter]);
    els.resTypeBreakdown.innerHTML = breakdownItems.map((item) => `
      <div class="breakdown-pill-row">
        <span class="breakdown-code">${item.code}</span>
        <div class="breakdown-content">
          <strong>${item.code} — ${item.label}</strong>
          <span>${item.detail}</span>
        </div>
      </div>
    `).join('');

    els.resMiniquizBox.innerHTML = `
      <strong>ผลมินิควิซความรู้จักความคุ้มครอง:</strong> คุณตอบถูก <strong>${state.miniQuizScore} / 3 ข้อ</strong>
      ${state.miniQuizScore >= 2
        ? '— ยอดเยี่ยม! คุณเข้าใจเงื่อนไขสำคัญของประกันและสวัสดิการได้ดี'
        : '— ยังมีบางเงื่อนไขที่หลายคนมักเข้าใจผิด (เช่น รพ.นอกสิทธิ, สต๊อกสินค้าในประกันไฟ, และระยะเวลารอคอย) ควรเช็กกรมธรรม์ให้ชัวร์ก่อนเกิดเหตุ!'}
    `;

    // 3. Diamond Radar Chart
    els.resDiamondChart.innerHTML = buildDiamondChartSVG(res.scores);
    els.resDiamondScores.innerHTML = `
      <div class="diamond-score-item"><span>เงินสำรอง</span><strong>${res.scores.emergency}%</strong></div>
      <div class="diamond-score-item"><span>คุ้มครองสุขภาพ</span><strong>${res.scores.health}%</strong></div>
      <div class="diamond-score-item"><span>เกราะร้านค้า</span><strong>${res.scores.shop}%</strong></div>
      <div class="diamond-score-item"><span>ความรู้ประกัน</span><strong>${res.scores.literacy}%</strong></div>
    `;

    // 4. Protection Gap Cards + Small Formulas (แยก 4 มิติชัดเจนตามหลักประกันภัย)
    els.resTotalGapBanner.innerHTML = `
      <div class="total-gap-label">ประมาณการ Protection Gap รวม (4 มิติ) ที่ควรวางแผนปิดช่องว่าง</div>
      <div class="total-gap-amount">${formatBaht(res.totalGap)} บาท</div>
    `;

    const emergencyCardClass = res.emergencyGap === 0 ? 'is-safe' : '';
    const healthCardClass = res.healthGap === 0 ? 'is-safe' : '';
    const lifeCardClass = res.lifeDebtGap === 0 ? 'is-safe' : '';
    const shopCardClass = res.hasShopWarning ? 'is-warning' : 'is-safe';

    const lifeFormulaParts = [];
    if (res.depObj.familyMonths > 0) {
      lifeFormulaParts.push(`(ส่วนตัว ${formatBaht(res.personalMonthlyExpense)} × ${res.depObj.familyMonths} ด.)`);
    }
    if (res.depObj.debtMonths > 0) {
      lifeFormulaParts.push(`(รายจ่ายรวม ${formatBaht(res.monthlyExpense)} × ${res.depObj.debtMonths} ด.)`);
    }
    const lifeFormulaStr = lifeFormulaParts.length > 0
      ? `max(0, [${lifeFormulaParts.join(' + ')}] − ประกันชีวิต/สินเชื่อ ${formatBaht(res.existingLifeValue)}) = <strong>${formatBaht(res.lifeDebtGap)} บาท</strong>`
      : `ไม่มีภาระคนข้างหลังหรือหนี้สินก้อนใหญ่เพิ่มเติม (เป้าหมาย = 0 บาท)`;

    els.resGapBreakdown.innerHTML = `
      <!-- 1. Emergency & Business Runway Gap -->
      <div class="gap-detail-card ${emergencyCardClass}">
        <div class="gap-detail-top">
          <span class="gap-detail-title">1. เงินสำรองฉุกเฉิน (${res.reserveMonths} เดือน)</span>
          <span class="gap-detail-value">${res.emergencyGap === 0 ? 'ครบแล้ว!' : formatBaht(res.emergencyGap) + ' บ.'}</span>
        </div>
        <p class="gap-detail-note">
          ${res.isExtendedRunway
            ? `กลุ่ม <strong>${res.typeCode}</strong> มีความเสี่ยงเงินจมสต๊อก/สภาพคล่องรั่วไหลสูง จึงปรับเกณฑ์สำรองเป็น <strong>9 เดือน</strong> (ร้าน ~${formatBaht(res.shopMonthlyExpense)} + ส่วนตัว ~${formatBaht(res.personalMonthlyExpense)} บ./ด.)`
            : `เกณฑ์มาตรฐานอาชีพอิสระ/SME สำรอง <strong>6 เดือน</strong> (ร้าน ~${formatBaht(res.shopMonthlyExpense)} + ส่วนตัว ~${formatBaht(res.personalMonthlyExpense)} บ./ด.)`}
        </p>
        <div class="gap-formula-box">
          <strong>สูตร:</strong> max(0, (ค่าใช้จ่าย ${formatBaht(res.monthlyExpense)} × ${res.reserveMonths} เดือน) − เงินสำรองที่มี ${formatBaht(res.emergencyFund)}) = <strong>${formatBaht(res.emergencyGap)} บาท</strong>
        </div>
      </div>

      <!-- 2. Health & Critical Illness Gap -->
      <div class="gap-detail-card ${healthCardClass}">
        <div class="gap-detail-top">
          <span class="gap-detail-title">2. สุขภาพ &amp; โรคร้ายแรง</span>
          <span class="gap-detail-value">${res.healthGap === 0 ? 'เพียงพอแล้ว!' : formatBaht(res.healthGap) + ' บ.'}</span>
        </div>
        <p class="gap-detail-note">
          ${res.axis1 === 'P'
            ? 'แกนหลักของคุณคือ <strong>P (เสี่ยงที่ตัวคน)</strong> อ้างอิงเกณฑ์ค่ารักษาโรคร้ายแรง รพ.เอกชนที่ <strong>2,500,000 บาท</strong> (หักลบเฉพาะวงเงินสุขภาพ)'
            : 'อ้างอิงเกณฑ์ค่ารักษาโรคร้ายแรงมาตรฐานที่ <strong>1,500,000 บาท</strong> (หักลบเฉพาะวงเงินสุขภาพ)'}
        </p>
        <div class="gap-formula-box">
          <strong>สูตร:</strong> max(0, เกณฑ์สุขภาพ ${formatBaht(res.healthBenchmark)} − วงเงินสุขภาพที่มี ${formatBaht(res.existingHealthValue)}) = <strong>${formatBaht(res.healthGap)} บาท</strong>
        </div>
      </div>

      <!-- 3. Life & Debt Protection Gap -->
      <div class="gap-detail-card ${lifeCardClass}">
        <div class="gap-detail-top">
          <span class="gap-detail-title">3. คุ้มครองครอบครัว &amp; ภาระหนี้สิน</span>
          <span class="gap-detail-value">${res.lifeDebtBenchmark === 0 ? 'ไม่มีภาระเพิ่ม' : (res.lifeDebtGap === 0 ? 'เพียงพอแล้ว!' : formatBaht(res.lifeDebtGap) + ' บ.')}</span>
        </div>
        <p class="gap-detail-note">
          ${res.depObj.desc} (แยกออกจากประกันสุขภาพและหักลบด้วยประกันชีวิต/สินเชื่อโดยเฉพาะ)
        </p>
        <div class="gap-formula-box">
          <strong>สูตร:</strong> ${lifeFormulaStr}
        </div>
      </div>

      <!-- 4. Shop & Business Interruption Gap -->
      <div class="gap-detail-card ${shopCardClass}">
        <div class="gap-detail-top">
          <span class="gap-detail-title">4. ร้านค้า &amp; ธุรกิจหยุดชะงัก (BI)</span>
          <span class="gap-detail-value">${res.hasShopWarning ? formatBaht(res.shopGap) + ' บ.' : (res.hasShopInsurance ? 'มีเกราะแล้ว' : 'เฝ้าระวัง')}</span>
        </div>
        <p class="gap-detail-note">
          ${res.hasShopWarning
            ? `⚠️ <strong>คำเตือนจุดบอดธุรกิจหยุดชะงัก!</strong> คุณมีรายจ่ายฝั่งร้าน ~<strong>${formatBaht(res.shopMonthlyExpense)} บ./ด.</strong> (${res.ratioObj.label}) แต่ยังไม่มีประกันร้านค้า/สต๊อกสินค้า`
            : (res.hasShopInsurance
              ? 'เยี่ยมมาก! คุณมีประกันร้านค้า/สต๊อกสินค้าแล้ว แนะนำเช็กทุนประกันให้ตรงกับมูลค่าสต๊อกปัจจุบันทุกปี'
              : 'ความเสี่ยงหลักของคุณอยู่ที่ตัวบุคคล (P) แต่หากมีหน้าร้านหรือสต๊อกมูลค่าสูง ควรพิจารณาทำประกันร้านค้าเสริมไว้ด้วย')}
        </p>
        <div class="gap-formula-box">
          ${res.hasShopWarning
            ? `<strong>สูตร:</strong> รายจ่ายฝั่งร้านค้า ${formatBaht(res.shopMonthlyExpense)} × 3 เดือน (ระยะฟื้นฟูกิจการเบื้องต้น) = <strong>${formatBaht(res.shopGap)} บาท</strong>`
            : `<strong>เกณฑ์ตรวจ:</strong> กลุ่มเสี่ยงร้าน (แกน S หรือรายจ่ายหนักร้าน 70%) ที่ไม่มีประกันร้านค้า จะคิดจากรายจ่ายฝั่งร้าน × 3 เดือน (ของคุณ = 0 บาท)`}
        </div>
      </div>
    `;

    // 5. Personalized Recommendations
    els.resBlindspot.innerHTML = `<strong>จุดบอดสำคัญของ ${ch.name}:</strong> ${ch.blindSpot}`;

    const dynamicRecs = [...ch.recommendations];
    if (res.emergencyGap > 0) {
      dynamicRecs.unshift(`เติมเงินสำรองฉุกเฉินเพิ่มอีก ${formatBaht(res.emergencyGap)} บาท เพื่อให้ครบเกณฑ์ ${res.reserveMonths} เดือน (${formatBaht(res.targetReserve)} บาท)`);
    }
    if (res.hasShopWarning) {
      dynamicRecs.unshift(`ปิดจุดบอดร้านค้าด่วน! พิจารณาประกันภัยร้านค้า SME + สต๊อกสินค้า + ธุรกิจหยุดชะงัก (รายจ่ายร้าน 3 เดือน = ${formatBaht(res.shopGap)} บาท)`);
    } else if (res.lifeDebtGap > 0) {
      dynamicRecs.unshift(`พิจารณาประกันชีวิตหรือประกันคุ้มครองสินเชื่อเพิ่มเติมประมาณ ${formatBaht(res.lifeDebtGap)} บาท เพื่อคุ้มครองครอบครัวและภาระหนี้สิน`);
    } else if (res.healthGap > 0) {
      dynamicRecs.push(`เสริมประกันสุขภาพเหมาจ่าย/โรคร้ายแรงเพิ่มอีกประมาณ ${formatBaht(res.healthGap)} บาท ให้ถึงเกณฑ์แนะนำ`);
    }

    // Keep top 4 crisp, non-redundant recommendations
    const topRecs = dynamicRecs.slice(0, 4);
    els.resRecommendations.innerHTML = topRecs.map((rec, idx) => `
      <li class="recommend-item">
        <span class="rec-num">${idx + 1}</span>
        <span>${rec}</span>
      </li>
    `).join('');
  }

  // ============================================================
  // Audio Button Wiring
  // ============================================================
  function syncAudioUI(isOn) {
    els.audioIconOn.hidden = !isOn;
    els.audioIconOff.hidden = isOn;
    els.audioLabel.textContent = isOn ? 'เพลง: เปิด' : 'เพลง: ปิด';
    els.btnAudioToggle.classList.toggle('is-muted', !isOn);
  }

  function initAudio() {
    syncAudioUI(true);

    // Start chill music gently on first tap anywhere
    const autoStartOnce = () => {
      if (window.chillAudio) {
        window.chillAudio.startOnFirstInteraction();
      }
      document.removeEventListener('pointerdown', autoStartOnce);
      document.removeEventListener('keydown', autoStartOnce);
    };
    document.addEventListener('pointerdown', autoStartOnce, { passive: true });
    document.addEventListener('keydown', autoStartOnce, { passive: true });

    els.btnAudioToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      if (!window.chillAudio) return;
      const isNowPlaying = window.chillAudio.toggleMute();
      syncAudioUI(isNowPlaying);
    });
  }

  // ============================================================
  // Share Result Summary
  // ============================================================
  function shareResult() {
    if (!state.lastResult) return;
    const ch = CHARACTERS[state.lastResult.typeCode];
    const r = state.lastResult;
    const text = [
      `🎯 ผลแบบทดสอบ วัดไซซ์ ของฉันคือ: ${ch.code} — ${ch.name}`,
      `${ch.quote}`,
      `📊 ความพร้อมรวม: ${r.scores.overall}%`,
      `💰 Protection Gap รวม: ${formatBaht(r.totalGap)} บาท`,
      `• เงินสำรองฉุกเฉิน (${r.reserveMonths} เดือน): ขาด ${formatBaht(r.emergencyGap)} บาท`,
      `• สุขภาพและโรคร้ายแรง: ขาด ${formatBaht(r.healthGap)} บาท`,
      r.lifeDebtBenchmark > 0 ? `• คุ้มครองครอบครัวและหนี้สิน: ขาด ${formatBaht(r.lifeDebtGap)} บาท` : null,
      r.hasShopWarning ? `• ความเสี่ยงร้านค้าหยุดชะงัก (3 เดือน): ${formatBaht(r.shopGap)} บาท` : null
    ].filter(Boolean).join('\n');

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text)
        .then(() => showToast('คัดลอกผลลัพธ์เรียบร้อยแล้ว!'))
        .catch(() => showToast('คัดลอกไม่สำเร็จ กรุณาลองใหม่'));
    } else {
      showToast('พร้อมแชร์ผลลัพธ์ ' + ch.code + '!');
    }
  }

  // ============================================================
  // Event Listeners & Init
  // ============================================================
  function bindEvents() {
    els.btnStartQuiz.addEventListener('click', startQuiz);
    els.btnOpenEncyclopedia.addEventListener('click', () => navigateTo('encyclopedia'));
    els.btnEncyclopediaStart.addEventListener('click', startQuiz);

    els.btnTopbarHome.addEventListener('click', () => navigateTo('home'));
    els.btnTopbarBack.addEventListener('click', () => {
      if (state.currentScreen === 'quiz') {
        if (state.quizIndex > 0) {
          state.quizIndex -= 1;
          renderQuizQuestion();
        } else {
          navigateTo('home');
        }
      } else if (state.currentScreen === 'gap') {
        state.quizIndex = QUIZ_QUESTIONS.length - 1;
        renderQuizQuestion();
        navigateTo('quiz');
      } else if (state.currentScreen === 'result') {
        navigateTo('gap');
      } else {
        navigateTo('home');
      }
    });

    els.btnQuizPrev.addEventListener('click', () => {
      if (state.quizIndex > 0) {
        state.quizIndex -= 1;
        renderQuizQuestion();
      }
    });

    els.btnShareResult.addEventListener('click', shareResult);
    els.btnResultEncyclopedia.addEventListener('click', () => navigateTo('encyclopedia'));
    els.btnRetakeQuiz.addEventListener('click', startQuiz);

    els.btnModalClose.addEventListener('click', closeCharacterModal);
    els.charModal.addEventListener('click', (e) => {
      if (e.target === els.charModal) closeCharacterModal();
    });

    els.btnOpenMethodology.addEventListener('click', () => {
      els.methodologyModal.hidden = false;
    });
    els.btnMethodologyClose.addEventListener('click', () => {
      els.methodologyModal.hidden = true;
    });
    els.methodologyModal.addEventListener('click', (e) => {
      if (e.target === els.methodologyModal) els.methodologyModal.hidden = true;
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (!els.charModal.hidden) closeCharacterModal();
        if (!els.methodologyModal.hidden) els.methodologyModal.hidden = true;
      }
    });
  }

  function init() {
    renderEncyclopedia();
    initGapForm();
    bindEvents();
    initAudio();
  }

  init();
})();
