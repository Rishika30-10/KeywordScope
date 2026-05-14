/* =============================================
   js/ui.js — DOM Rendering & UI State Management
   ============================================= */

const UI = (() => {

  /* ── Section Visibility ─────────────────── */
  function showSection(id)  { document.getElementById(id)?.classList.remove('d-none'); }
  function hideSection(id)  { document.getElementById(id)?.classList.add('d-none'); }

  function showLoading() {
    hideSection('results-section');
    showSection('loading-section');
    window.scrollTo({ top: document.getElementById('loading-section').offsetTop - 80, behavior: 'smooth' });
  }

  function hideLoading() { hideSection('loading-section'); }

  function showResults() {
    showSection('results-section');
    window.scrollTo({ top: document.getElementById('results-section').offsetTop - 80, behavior: 'smooth' });
  }

  /* ── Loading Step Progression ───────────── */
  let _stepIdx = 0, _stepTimer = null;

  function startLoadingSteps() {
    _stepIdx = 0;
    _updateStep(0);
    _stepTimer = setInterval(() => {
      _stepIdx++;
      if (_stepIdx < 4) _updateStep(_stepIdx);
      else clearInterval(_stepTimer);
    }, 350);
  }

  function stopLoadingSteps() {
    clearInterval(_stepTimer);
    for (let i = 1; i <= 4; i++) {
      const el = document.getElementById(`lstep-${i}`);
      if (el) { el.classList.add('active'); el.querySelector('i').className = 'bi bi-check-circle-fill'; }
    }
  }

  function _updateStep(idx) {
    const msgEl = document.getElementById('loading-msg');
    if (msgEl) msgEl.textContent = CONFIG.LOADING_STEPS[idx] || '';
    for (let i = 1; i <= 4; i++) {
      const el = document.getElementById(`lstep-${i}`);
      if (!el) continue;
      if (i <= idx + 1) { el.classList.add('active'); el.querySelector('i').className = 'bi bi-check-circle-fill'; }
      else              { el.classList.remove('active'); el.querySelector('i').className = 'bi bi-circle'; }
    }
  }

  /* ── Analyze Button State ────────────────── */
  function setAnalyzeBtn(state) {
    const btn  = document.getElementById('analyze-btn');
    const text = document.getElementById('btn-text');
    const hint = document.getElementById('analyze-hint');
    if (state === 'loading') {
      btn.disabled = true;
      text.innerHTML = '<span class="pulse-anim">Analysing...</span>';
      hint.textContent = 'Just a moment...';
    } else if (state === 'ready') {
      btn.disabled = false;
      text.textContent = 'Analyze Keywords';
      hint.textContent = '';
    } else {
      btn.disabled = true;
      text.textContent = 'Analyze Keywords';
      hint.textContent = 'Paste both fields to start analysis';
    }
  }

  /* ── Score Ring ──────────────────────────── */
  function renderScore(score) {
    const grade  = Parser.getGrade(score);
    const offset = Parser.scoreToOffset(score);

    document.getElementById('score-number').textContent = `${score}%`;

    const gradeEl = document.getElementById('score-grade');
    gradeEl.textContent = grade.grade;
    gradeEl.style.color = grade.color;

    document.getElementById('score-verdict').textContent = grade.verdict;

    const ring = document.getElementById('ring-fill');
    ring.style.stroke = grade.color;
    ring.style.strokeDashoffset = '502.65';
    requestAnimationFrame(() => requestAnimationFrame(() => {
      ring.style.strokeDashoffset = offset;
    }));
  }

  /* ── Stats Row ───────────────────────────── */
  function renderStats(total, matched, missing, critical) {
    document.getElementById('stat-total').textContent    = total;
    document.getElementById('stat-matched').textContent  = matched;
    document.getElementById('stat-missing').textContent  = missing;
    document.getElementById('stat-critical').textContent = critical;
  }

  /* ── Keyword List ────────────────────────── */
  function renderKeywordList(keywords, containerId, filtersId, countId) {
    const container = document.getElementById(containerId);
    const filtersEl = document.getElementById(filtersId);
    const countEl   = document.getElementById(countId);

    container.innerHTML = '';
    filtersEl.innerHTML = '';
    countEl.textContent = keywords.length;

    if (!keywords.length) {
      container.innerHTML = `<p style="color:var(--clr-text-muted);font-size:13px;text-align:center;padding:2rem 0">
        <i class="bi bi-check2-all" style="font-size:2rem;display:block;margin-bottom:8px"></i>
        No keywords in this category.</p>`;
      return;
    }

    const cats = Parser.getCategories(keywords);
    if (cats.length > 1) {
      filtersEl.appendChild(_filterBtn('All', 'all', true));
      cats.forEach(cat => filtersEl.appendChild(_filterBtn(Parser.categoryLabel(cat), cat, false)));
      filtersEl.addEventListener('click', e => {
        const btn = e.target.closest('.filter-btn');
        if (!btn) return;
        filtersEl.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const f = btn.dataset.cat;
        container.querySelectorAll('.kw-item').forEach(item => {
          item.classList.toggle('hidden', f !== 'all' && item.dataset.cat !== f);
        });
      });
    }

    keywords.forEach((kw, i) => container.appendChild(_kwItem(kw, i)));
  }

  function _filterBtn(label, cat, active) {
    const btn = document.createElement('button');
    btn.className = 'filter-btn' + (active ? ' active' : '');
    btn.textContent = label;
    btn.dataset.cat = cat;
    return btn;
  }

  function _kwItem(kw, idx) {
    const cat = kw.category || 'other';
    const div = document.createElement('div');
    div.className = 'kw-item';
    div.dataset.cat = cat;
    div.style.animationDelay = `${idx * 0.04}s`;

    const priorityIcon = kw.priority === 'critical' ? '🔴' : kw.priority === 'high' ? '🟡' : '⚪';

    div.innerHTML = `
      <div class="kw-dot dot-${cat}"></div>
      <div class="kw-info">
        <span class="kw-word">${_esc(kw.word)}</span>
        <div class="kw-meta">${_esc(kw.context || '')} <span class="priority-${kw.priority}">${priorityIcon} ${kw.priority}</span></div>
      </div>
      <span class="kw-badge cat-${cat}">${Parser.categoryLabel(cat)}</span>
    `;
    return div;
  }

  /* ── Suggestions ─────────────────────────── */
  function renderSuggestions(suggestions = []) {
    const body = document.getElementById('suggestions-body');
    body.innerHTML = '';
    if (!suggestions.length) {
      body.innerHTML = `<p style="color:var(--clr-text-muted);font-size:13px">Great — no critical suggestions needed!</p>`;
      return;
    }
    suggestions.forEach((s, i) => {
      const card = document.createElement('div');
      card.className = 'suggestion-card';
      card.style.animationDelay = `${i * 0.06}s`;
      card.innerHTML = `
        <div class="suggestion-kw"><i class="bi bi-plus-circle-fill"></i> ${_esc(s.keyword)}</div>
        <p class="suggestion-tip">${_esc(s.tip)}</p>
      `;
      body.appendChild(card);
    });
  }

  /* ── Char Counter ────────────────────────── */
  function updateCharCounter(counterId, text) {
    const el = document.getElementById(counterId);
    if (!el) return;
    const len = text.trim().length;
    el.textContent = len > 0 ? `${len.toLocaleString()} chars` : '0 chars';
    el.style.color = len > 50 ? 'var(--clr-success)' : 'var(--clr-text-muted)';
  }

  /* ── Error Toast ─────────────────────────── */
  function showError(message) {
    document.getElementById('err-toast')?.remove();
    const toast = document.createElement('div');
    toast.id = 'err-toast';
    toast.style.cssText = `
      position:fixed;bottom:24px;left:50%;transform:translateX(-50%);
      background:#1e0a0f;border:1px solid var(--clr-danger);
      color:var(--clr-danger);border-radius:12px;padding:12px 20px;
      font-size:14px;z-index:9999;max-width:480px;text-align:center;
      box-shadow:0 8px 32px rgba(0,0,0,0.6);
      animation:fadeUp 0.3s cubic-bezier(0.16,1,0.3,1) both;
    `;
    toast.innerHTML = `<i class="bi bi-exclamation-circle me-2"></i>${_esc(message)}`;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 5000);
  }

  /* ── Copy Report ─────────────────────────── */
  function buildPlainTextReport(data, score) {
    const grade = Parser.getGrade(score);
    const { matched, missing } = Parser.splitKeywords(data.keywords);
    let r = `RESUME KEYWORD SCAN REPORT\n${'='.repeat(40)}\n`;
    r += `Match Score  : ${score}% (${grade.grade})\n`;
    r += `Total        : ${data.total_keywords}  |  Matched: ${matched.length}  |  Missing: ${missing.length}\n\n`;
    r += `MISSING KEYWORDS\n${'-'.repeat(30)}\n`;
    missing.forEach(k => { r += `• [${k.priority.toUpperCase()}] ${k.word} (${k.category})\n`; });
    r += `\nMATCHED KEYWORDS\n${'-'.repeat(30)}\n`;
    matched.forEach(k => { r += `✓ ${k.word} (${k.category})\n`; });
    if (data.suggestions?.length) {
      r += `\nSUGGESTIONS\n${'-'.repeat(30)}\n`;
      data.suggestions.forEach(s => { r += `→ ${s.keyword}: ${s.tip}\n\n`; });
    }
    return r;
  }

  function _esc(str) {
    return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  }

  return {
    showLoading, hideLoading, showResults,
    showSection, hideSection,
    startLoadingSteps, stopLoadingSteps,
    setAnalyzeBtn, renderScore, renderStats,
    renderKeywordList, renderSuggestions,
    updateCharCounter, showError, buildPlainTextReport,
  };

})();
