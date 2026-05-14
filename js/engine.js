/* =============================================
   js/engine.js — Pure JS Keyword Extraction & Matching
   No API key needed. Works 100% offline.
   ============================================= */

const Engine = (() => {

  /* ─────────────────────────────────────────
     1. TOKENISE
     Split text into cleaned word tokens
  ───────────────────────────────────────── */
  function tokenise(text) {
    return text
      .toLowerCase()
      .replace(/[^a-z0-9\s.#+\-\/]/g, ' ')  // keep . # + - /
      .split(/\s+/)
      .map(w => w.replace(/^[^a-z0-9]+|[^a-z0-9]+$/g, '')) // strip edge punctuation
      .filter(w => w.length > 1);
  }

  /* ─────────────────────────────────────────
     2. EXTRACT MULTI-WORD PHRASES FIRST
     e.g. "machine learning", "ci/cd", "full stack"
  ───────────────────────────────────────── */
  function extractPhrases(text) {
    const lower = text.toLowerCase();
    const found = new Set();

    // Check all known multi-word terms across all dictionaries
    const allDicts = [CONFIG.TECH_TERMS, CONFIG.SOFT_SKILL_TERMS, CONFIG.CERT_TERMS, CONFIG.ROLE_TERMS];
    allDicts.forEach(dict => {
      dict.forEach(term => {
        if (term.includes(' ') || term.includes('/') || term.includes('.')) {
          // Use word-boundary-like matching
          const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
          const regex = new RegExp(`(?<![a-z0-9])${escaped}(?![a-z0-9])`, 'i');
          if (regex.test(lower)) {
            found.add(term.toLowerCase());
          }
        }
      });
    });

    return found;
  }

  /* ─────────────────────────────────────────
     3. CLASSIFY a single keyword
  ───────────────────────────────────────── */
  function classify(word) {
    const w = word.toLowerCase();
    if (CONFIG.CERT_TERMS.has(w))       return 'certification';
    if (CONFIG.ROLE_TERMS.has(w))       return 'role';
    if (CONFIG.TECH_TERMS.has(w))       return 'technical';
    if (CONFIG.SOFT_SKILL_TERMS.has(w)) return 'soft-skill';
    return 'other';
  }

  /* ─────────────────────────────────────────
     4. SCORE PRIORITY
     critical = in known dict, high = other dict, medium = generic
  ───────────────────────────────────────── */
  function scorePriority(word) {
    const w = word.toLowerCase();
    const inKnown = CONFIG.TECH_TERMS.has(w) || CONFIG.CERT_TERMS.has(w) || CONFIG.ROLE_TERMS.has(w);
    if (inKnown) return 'critical';
    if (CONFIG.SOFT_SKILL_TERMS.has(w)) return 'high';
    return 'medium';
  }

  /* ─────────────────────────────────────────
     5. EXTRACT KEYWORDS FROM JOB DESCRIPTION
  ───────────────────────────────────────── */
  function extractKeywords(jdText) {
    const phrases   = extractPhrases(jdText);
    const tokens    = tokenise(jdText);
    const keywords  = new Map(); // word -> {category, priority, freq}

    // Add phrases first (higher priority)
    phrases.forEach(phrase => {
      if (!keywords.has(phrase)) {
        keywords.set(phrase, {
          word:     phrase,
          category: classify(phrase),
          priority: scorePriority(phrase),
          freq:     1,
        });
      }
    });

    // Add single tokens — skip stop words and words covered by phrases
    tokens.forEach(token => {
      if (CONFIG.STOP_WORDS.has(token)) return;
      if (token.length < 2)             return;

      // Skip if this token is part of an already-found phrase
      const coveredByPhrase = [...phrases].some(p => p.includes(token) && p !== token);
      if (coveredByPhrase) return;

      if (keywords.has(token)) {
        keywords.get(token).freq++;
      } else {
        const cat = classify(token);
        // Only add single tokens that are: in a known dict OR appear 2+ times OR are 4+ chars non-stopword
        const inAnyDict = CONFIG.TECH_TERMS.has(token) || CONFIG.SOFT_SKILL_TERMS.has(token) ||
                          CONFIG.CERT_TERMS.has(token) || CONFIG.ROLE_TERMS.has(token);
        if (inAnyDict || token.length >= 4) {
          keywords.set(token, {
            word:     token,
            category: cat,
            priority: scorePriority(token),
            freq:     1,
          });
        }
      }
    });

    // Second pass: boost freq for repeated tokens
    tokens.forEach(token => {
      if (keywords.has(token)) {
        keywords.get(token).freq = tokens.filter(t => t === token).length;
      }
    });

    // Filter: keep known-dict words + high-freq (2+) words, remove pure noise
    const filtered = [...keywords.values()].filter(kw => {
      const inDict = CONFIG.TECH_TERMS.has(kw.word) || CONFIG.SOFT_SKILL_TERMS.has(kw.word) ||
                     CONFIG.CERT_TERMS.has(kw.word) || CONFIG.ROLE_TERMS.has(kw.word);
      return inDict || kw.freq >= 2 || kw.word.includes('/') || kw.word.includes('+');
    });

    // Sort: critical first, then by frequency
    filtered.sort((a, b) => {
      const pOrder = { critical: 0, high: 1, medium: 2 };
      if (pOrder[a.priority] !== pOrder[b.priority]) return pOrder[a.priority] - pOrder[b.priority];
      return b.freq - a.freq;
    });

    // Cap at 40 keywords
    return filtered.slice(0, 40);
  }

  /* ─────────────────────────────────────────
     6. CHECK IF KEYWORD EXISTS IN RESUME
  ───────────────────────────────────────── */
  function foundInResume(keyword, resumeText) {
    const lower    = resumeText.toLowerCase();
    const escaped  = keyword.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex    = new RegExp(`(?<![a-z0-9])${escaped}(?![a-z0-9])`, 'i');
    return regex.test(lower);
  }

  /* ─────────────────────────────────────────
     7. GENERATE SUGGESTION TIP
  ───────────────────────────────────────── */
  function generateTip(keyword, category) {
    const tips = {
      technical:     `Add "${keyword}" explicitly in your Skills section or mention a project where you used it.`,
      tool:          `List "${keyword}" under Tools or Technologies in your Skills section.`,
      'soft-skill':  `Demonstrate "${keyword}" through specific examples in your experience bullet points.`,
      certification: `If you hold a "${keyword}" certification, list it under Certifications. If not, consider pursuing it.`,
      role:          `If applicable, use the title "${keyword}" in your experience or summary section.`,
      other:         `Try to naturally include "${keyword}" in your professional summary or experience section.`,
    };
    return tips[category] || tips.other;
  }

  /* ─────────────────────────────────────────
     8. MAIN ANALYSE FUNCTION
     Returns same shape as old API response
  ───────────────────────────────────────── */
  function analyse(jobDescription, resumeText) {
    const keywords = extractKeywords(jobDescription);

    // Cross-reference with resume
    const annotated = keywords.map(kw => ({
      word:            kw.word,
      category:        kw.category,
      priority:        kw.priority,
      found_in_resume: foundInResume(kw.word, resumeText),
      context:         `Appears ${kw.freq}x in job description.`,
    }));

    const matched = annotated.filter(k => k.found_in_resume);
    const missing = annotated.filter(k => !k.found_in_resume);

    // Score = % of keywords found (weighted: critical=3, high=2, medium=1)
    const weights    = { critical: 3, high: 2, medium: 1 };
    const totalW     = annotated.reduce((s, k) => s + (weights[k.priority] || 1), 0);
    const matchedW   = matched.reduce((s, k)  => s + (weights[k.priority] || 1), 0);
    const score      = totalW > 0 ? Math.round((matchedW / totalW) * 100) : 0;

    // Top suggestions: only missing critical/high keywords, max 8
    const suggestions = missing
      .filter(k => k.priority === 'critical' || k.priority === 'high')
      .slice(0, 8)
      .map(k => ({
        keyword: k.word,
        tip:     generateTip(k.word, k.category),
      }));

    return {
      score,
      total_keywords: annotated.length,
      keywords:       annotated,
      suggestions,
    };
  }

  return { analyse };

})();
