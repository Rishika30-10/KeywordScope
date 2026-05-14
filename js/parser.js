/* =============================================
   js/parser.js — Data Parsing & Transformation Helpers
   ============================================= */

const Parser = (() => {

  function splitKeywords(keywords = []) {
    return {
      matched: keywords.filter(k => k.found_in_resume),
      missing: keywords.filter(k => !k.found_in_resume),
    };
  }

  function countCritical(keywords = []) {
    return keywords.filter(k => !k.found_in_resume && k.priority === 'critical').length;
  }

  function getCategories(keywords = []) {
    return [...new Set(keywords.map(k => k.category))];
  }

  function getGrade(score) {
    return CONFIG.GRADES.find(g => score >= g.min) || CONFIG.GRADES[CONFIG.GRADES.length - 1];
  }

  function categoryLabel(cat) {
    return CONFIG.CATEGORIES[cat]?.label || cat;
  }

  // SVG ring: circumference = 2 * π * 80 ≈ 502.65
  function scoreToOffset(score) {
    const c = 2 * Math.PI * 80;
    return c - (score / 100) * c;
  }

  function sanitizeInput(text = '') {
    return text.trim().replace(/\s{3,}/g, '\n\n');
  }

  function validateInputs(jd, resume) {
    if (!jd || jd.trim().length < 10)     return 'Please enter a job description.';
    if (!resume || resume.trim().length < 10) return 'Please enter your resume text.';
    return null;
  }

  return {
    splitKeywords,
    countCritical,
    getCategories,
    getGrade,
    categoryLabel,
    scoreToOffset,
    sanitizeInput,
    validateInputs,
  };

})();
