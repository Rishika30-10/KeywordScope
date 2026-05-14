/* =============================================
   js/app.js — Main Application Controller
   Wires: Config → Engine → Parser → UI
   No API key required.
   ============================================= */

(function () {
  'use strict';

  /* ── State ──────────────────────────────── */
  let lastResult = null;

  /* ── DOM Refs ───────────────────────────── */
  const jdTextarea     = document.getElementById('job-description');
  const resumeTextarea = document.getElementById('resume-text');
  const analyzeBtn     = document.getElementById('analyze-btn');
  const rescanBtn      = document.getElementById('rescan-btn');
  const copyReportBtn  = document.getElementById('copy-report-btn');
  const clearJdBtn     = document.getElementById('clear-jd');
  const clearResumeBtn = document.getElementById('clear-resume');
  const pasteJdBtn     = document.getElementById('paste-jd');
  const pasteResumeBtn = document.getElementById('paste-resume');

  /* ── Input Watchers ─────────────────────── */
  function onInputChange() {
    UI.updateCharCounter('jd-counter',     jdTextarea.value);
    UI.updateCharCounter('resume-counter', resumeTextarea.value);
    const ok = jdTextarea.value.trim().length > 10 && resumeTextarea.value.trim().length > 10;
    UI.setAnalyzeBtn(ok ? 'ready' : 'disabled');
  }

  jdTextarea.addEventListener('input',     onInputChange);
  resumeTextarea.addEventListener('input', onInputChange);

  /* ── Clear ──────────────────────────────── */
  clearJdBtn.addEventListener('click', () => { jdTextarea.value = '';     onInputChange(); jdTextarea.focus(); });
  clearResumeBtn.addEventListener('click', () => { resumeTextarea.value = ''; onInputChange(); resumeTextarea.focus(); });

  /* ── Paste ──────────────────────────────── */
  async function pasteInto(textarea) {
    try {
      textarea.value = await navigator.clipboard.readText();
      onInputChange();
    } catch {
      UI.showError('Clipboard access denied. Use Ctrl+V / Cmd+V to paste manually.');
    }
  }
  pasteJdBtn.addEventListener('click',     () => pasteInto(jdTextarea));
  pasteResumeBtn.addEventListener('click', () => pasteInto(resumeTextarea));

  /* ── Analyse ────────────────────────────── */
  analyzeBtn.addEventListener('click', runAnalysis);

  function runAnalysis() {
    const jd     = Parser.sanitizeInput(jdTextarea.value);
    const resume = Parser.sanitizeInput(resumeTextarea.value);

    const err = Parser.validateInputs(jd, resume);
    if (err) { UI.showError(err); return; }

    UI.setAnalyzeBtn('loading');
    UI.showLoading();
    UI.startLoadingSteps();

    // Use setTimeout so the loading UI renders before the sync work runs
    setTimeout(() => {
      try {
        const data = Engine.analyse(jd, resume);
        lastResult = data;
        UI.stopLoadingSteps();

        setTimeout(() => {
          UI.hideLoading();
          renderResults(data);
          UI.setAnalyzeBtn('ready');
        }, 300);

      } catch (e) {
        UI.hideLoading();
        UI.setAnalyzeBtn('ready');
        UI.showError('Something went wrong during analysis. Please try again.');
        console.error('[KeywordScope]', e);
      }
    }, 1400); // let all 4 loading steps show
  }

  /* ── Render Results ─────────────────────── */
  function renderResults(data) {
    const score    = Math.min(100, Math.max(0, data.score || 0));
    const keywords = data.keywords || [];
    const { matched, missing } = Parser.splitKeywords(keywords);
    const critical = Parser.countCritical(keywords);

    UI.renderScore(score);
    UI.renderStats(keywords.length, matched.length, missing.length, critical);
    UI.renderKeywordList(missing, 'missing-keywords', 'missing-filters', 'missing-count');
    UI.renderKeywordList(matched, 'matched-keywords', 'matched-filters', 'matched-count');
    UI.renderSuggestions(data.suggestions || []);
    UI.showResults();
  }

  /* ── Rescan ─────────────────────────────── */
  rescanBtn.addEventListener('click', () => {
    UI.hideSection('results-section');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    lastResult = null;
    onInputChange();
  });

  /* ── Copy Report ────────────────────────── */
  copyReportBtn.addEventListener('click', async () => {
    if (!lastResult) return;
    const report = UI.buildPlainTextReport(lastResult, lastResult.score || 0);
    try {
      await navigator.clipboard.writeText(report);
      const orig = copyReportBtn.innerHTML;
      copyReportBtn.innerHTML = '<i class="bi bi-check-lg me-2"></i>Copied!';
      copyReportBtn.style.cssText += 'color:var(--clr-success);border-color:var(--clr-success);';
      setTimeout(() => {
        copyReportBtn.innerHTML = orig;
        copyReportBtn.style.color = '';
        copyReportBtn.style.borderColor = '';
      }, 2500);
    } catch {
      UI.showError('Could not copy — please copy manually.');
    }
  });

  /* ── Keyboard Shortcut Ctrl+Enter ────────── */
  document.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && !analyzeBtn.disabled) runAnalysis();
  });

  /* ── Init ────────────────────────────────── */
  onInputChange();

})();
