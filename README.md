# KeywordScope — Resume Keyword Scanner

A professional, AI-powered resume keyword scanner built with HTML, CSS, JavaScript, and Bootstrap 5.

---

## Project Structure

```
resume-keyword-scanner/
│
├── index.html              ← Main HTML entry point
│
├── css/
│   ├── variables.css       ← CSS custom properties / design tokens
│   ├── base.css            ← Reset, typography, global element styles
│   ├── layout.css          ← Navbar, hero, section layouts
│   ├── components.css      ← Input cards, buttons, loading, stat cards
│   ├── results.css         ← Score ring, keyword panels, suggestions
│   └── animations.css      ← Keyframes and transition helpers
│
├── js/
│   ├── config.js           ← API key, model, categories, grade thresholds
│   ├── api.js              ← Claude API interface (fetch + prompt building)
│   ├── parser.js           ← Data transformation and validation helpers
│   ├── ui.js               ← All DOM rendering and UI state management
│   └── app.js              ← Main controller — wires everything together
│
└── README.md               ← This file
```

---

## Setup

### 1. Get an Anthropic API Key
Sign up at https://console.anthropic.com and create an API key.

### 2. Add Your Key
Open `js/config.js` and replace the placeholder:

```js
API_KEY: 'YOUR_ANTHROPIC_API_KEY_HERE',
```

with your actual key:

```js
API_KEY: 'sk-ant-api...',
```

### 3. Open the App
Simply open `index.html` in any modern browser.
> **Note:** Because this app calls the Anthropic API directly from the browser, you must either:
> - Open via a local server (`npx serve .` or VS Code Live Server), OR
> - Ensure your browser allows CORS for local files

---

## How It Works

1. **Paste** a job description and your resume text
2. **Click Analyze** (or press `Ctrl+Enter` / `Cmd+Enter`)
3. The app sends both texts to Claude via the Anthropic API
4. Claude extracts keywords, cross-references your resume, and returns structured JSON
5. Results are rendered: match score, missing keywords (with categories & priority), matched keywords, and actionable suggestions

---

## Features

- Match score ring with letter grade (Excellent / Good / Fair / Weak)
- Keywords categorized: Technical, Soft Skill, Tool/Platform, Certification, Role, Other
- Priority flags: Critical / High / Medium
- Category filter buttons on each keyword panel
- Actionable suggestions for top missing keywords
- Copy full report to clipboard
- Keyboard shortcut: `Ctrl+Enter` / `Cmd+Enter` to analyze
- Paste-from-clipboard buttons
- Character counters on both input fields
- Fully responsive (mobile-friendly)

---

## Tech Stack

| Layer      | Technology                          |
|------------|-------------------------------------|
| Markup     | HTML5                               |
| Styling    | CSS3 (custom properties) + Bootstrap 5.3 |
| Icons      | Bootstrap Icons 1.11               |
| Fonts      | Google Fonts (Syne + DM Sans)       |
| Logic      | Vanilla JavaScript (ES6+, IIFE modules) |
| AI         | Anthropic Claude API (claude-sonnet-4) |
