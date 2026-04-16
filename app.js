/* === THEME TOGGLE === */
(function () {
  const t = document.querySelector('[data-theme-toggle]');
  const r = document.documentElement;
  let d = matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light';
  r.setAttribute('data-theme', d);
  updateToggleIcon();

  if (t) {
    t.addEventListener('click', () => {
      d = d === 'dark' ? 'light' : 'dark';
      r.setAttribute('data-theme', d);
      t.setAttribute('aria-label', 'Switch to ' + (d === 'dark' ? 'light' : 'dark') + ' mode');
      updateToggleIcon();
    });
  }

  function updateToggleIcon() {
    if (!t) return;
    t.innerHTML = d === 'dark'
      ? '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>'
      : '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
  }
})();

/* === MOBILE SIDEBAR TOGGLE === */
(function () {
  const btn = document.querySelector('.mobile-menu-btn');
  const sidebar = document.querySelector('.sidebar');
  const overlay = document.querySelector('.sidebar-overlay');

  if (btn && sidebar) {
    btn.addEventListener('click', () => {
      sidebar.classList.toggle('open');
      if (overlay) overlay.classList.toggle('visible');
    });

    if (overlay) {
      overlay.addEventListener('click', () => {
        sidebar.classList.remove('open');
        overlay.classList.remove('visible');
      });
    }

    // Close on nav click (mobile)
    sidebar.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        if (window.innerWidth <= 900) {
          sidebar.classList.remove('open');
          if (overlay) overlay.classList.remove('visible');
        }
      });
    });
  }
})();

/* === SYNTAX HIGHLIGHTING === */
function highlightPython(code) {
  // Tokenize approach: split into segments, highlight each
  let html = code
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  // Placeholder approach: replace complex tokens with placeholders, then restore
  const placeholders = [];
  function ph(text) {
    const idx = placeholders.length;
    placeholders.push(text);
    return '\x00PH' + idx + '\x00';
  }

  // 1. Comments
  html = html.replace(/(#[^\n]*)/g, (m) => ph('<span class="token-comment">' + m + '</span>'));

  // 2. Triple-quoted strings
  html = html.replace(/("""[\s\S]*?"""|'''[\s\S]*?''')/g, (m) => ph('<span class="token-string">' + m + '</span>'));

  // 3. f-strings and regular strings
  html = html.replace(/(f?"[^"\n]*"|f?'[^'\n]*')/g, (m) => ph('<span class="token-string">' + m + '</span>'));

  // 4. Decorators
  html = html.replace(/(@\w[\w.]*)/g, (m) => ph('<span class="token-decorator">' + m + '</span>'));

  // 5. Keywords
  const keywords = ['from', 'import', 'def', 'class', 'return', 'if', 'elif', 'else', 'for', 'while',
    'try', 'except', 'finally', 'with', 'as', 'in', 'not', 'and', 'or', 'is', 'lambda',
    'yield', 'raise', 'pass', 'break', 'continue', 'async', 'await', 'assert', 'global', 'nonlocal'];
  const kwRe = new RegExp('\\b(' + keywords.join('|') + ')\\b', 'g');
  html = html.replace(kwRe, (m) => '<span class="token-keyword">' + m + '</span>');

  // 6. Booleans and None
  html = html.replace(/\b(True|False|None)\b/g, '<span class="token-bool">$1</span>');

  // 7. self
  html = html.replace(/\b(self)\b/g, '<span class="token-self">$1</span>');

  // 8. Built-in functions (before open paren)
  const builtins = ['print', 'len', 'range', 'type', 'str', 'int', 'float', 'bool', 'list', 'dict',
    'set', 'tuple', 'isinstance', 'hasattr', 'getattr', 'setattr', 'super', 'property',
    'staticmethod', 'classmethod', 'enumerate', 'zip', 'map', 'filter', 'any', 'all', 'open'];
  const builtinRe = new RegExp('\\b(' + builtins.join('|') + ')(?=\\()', 'g');
  html = html.replace(builtinRe, '<span class="token-builtin">$1</span>');

  // 9. Numbers
  html = html.replace(/\b(\d+\.?\d*)\b/g, '<span class="token-number">$1</span>');

  // Restore placeholders
  html = html.replace(/\x00PH(\d+)\x00/g, (_, idx) => placeholders[parseInt(idx)]);

  return html;
}

function highlightBash(code) {
  let html = code
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  // Placeholder approach for bash too
  const placeholders = [];
  function ph(text) {
    const idx = placeholders.length;
    placeholders.push(text);
    return '\x00PH' + idx + '\x00';
  }

  // Comments
  html = html.replace(/(#[^\n]*)/g, (m) => ph('<span class="token-comment">' + m + '</span>'));

  // Strings
  html = html.replace(/"([^"]*)"/g, (m, g1) => ph('<span class="token-string">"' + g1 + '"</span>'));

  // Commands at start of line
  html = html.replace(/^(\s*)(pip|python|agentguard|pytest|curl|cd|mkdir|cat|echo|export)/gm,
    (m, ws, cmd) => ws + '<span class="token-command">' + cmd + '</span>');

  // Flags
  html = html.replace(/(\s)(--?\w[\w-]*)/g, '$1<span class="token-flag">$2</span>');

  // Restore placeholders
  html = html.replace(/\x00PH(\d+)\x00/g, (_, idx) => placeholders[parseInt(idx)]);

  return html;
}

function highlightTOML(code) {
  let html = code
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  // Comments
  html = html.replace(/(#[^\n]*)/g, '<span class="token-comment">$1</span>');

  // Section headers
  html = html.replace(/^(\[[\w.]+\])/gm, '<span class="token-decorator">$1</span>');

  // Strings
  html = html.replace(/"([^"]*)"/g, '<span class="token-string">"$1"</span>');

  // Numbers and booleans
  html = html.replace(/\b(true|false)\b/g, '<span class="token-bool">$1</span>');
  html = html.replace(/\b(\d+\.?\d*)\b/g, '<span class="token-number">$1</span>');

  // Keys
  html = html.replace(/^(\w[\w_]*)\s*=/gm, '<span class="token-property">$1</span> =');

  return html;
}

function highlightJSON(code) {
  let html = code
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  // Keys
  html = html.replace(/"(\w[\w_]*)"\s*:/g, '<span class="token-property">"$1"</span>:');

  // String values
  html = html.replace(/:\s*"([^"]*)"/g, ': <span class="token-string">"$1"</span>');

  // Numbers and booleans
  html = html.replace(/\b(true|false|null)\b/g, '<span class="token-bool">$1</span>');
  html = html.replace(/:\s*(\d+\.?\d*)/g, ': <span class="token-number">$1</span>');

  return html;
}

function highlightCode() {
  document.querySelectorAll('.code-block-wrapper').forEach(wrapper => {
    const codeEl = wrapper.querySelector('code');
    if (!codeEl || codeEl.dataset.highlighted) return;

    const lang = codeEl.dataset.lang || 'text';
    const raw = codeEl.textContent;

    if (lang === 'python' || lang === 'py') {
      codeEl.innerHTML = highlightPython(raw);
    } else if (lang === 'bash' || lang === 'shell') {
      codeEl.innerHTML = highlightBash(raw);
    } else if (lang === 'toml') {
      codeEl.innerHTML = highlightTOML(raw);
    } else if (lang === 'json' || lang === 'jsonl') {
      codeEl.innerHTML = highlightJSON(raw);
    }

    codeEl.dataset.highlighted = 'true';
  });
}

/* === COPY BUTTONS === */
function initCopyButtons() {
  document.querySelectorAll('.copy-btn').forEach(btn => {
    if (btn.dataset.bound) return;
    btn.dataset.bound = 'true';

    btn.addEventListener('click', () => {
      const wrapper = btn.closest('.code-block-wrapper') || btn.closest('.hero-install');
      const codeEl = wrapper ? wrapper.querySelector('code') : null;
      if (!codeEl) return;

      const text = codeEl.textContent;
      navigator.clipboard.writeText(text).then(() => {
        btn.classList.add('copied');
        const origHTML = btn.innerHTML;
        btn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg> Copied!';
        setTimeout(() => {
          btn.classList.remove('copied');
          btn.innerHTML = origHTML;
        }, 2000);
      });
    });
  });
}

/* === ACTIVE SIDEBAR LINK === */
function setActiveSidebarLink() {
  const path = window.location.pathname;
  const hash = window.location.hash;

  document.querySelectorAll('.sidebar-nav a').forEach(a => {
    a.classList.remove('active');
    const href = a.getAttribute('href');
    if (!href) return;

    // Exact path match for guide pages
    if (href.includes('.html') && path.endsWith(href.replace('./', ''))) {
      a.classList.add('active');
    }
    // Hash match for index page sections
    else if (hash && href === hash) {
      a.classList.add('active');
    }
    // Default: first link on index
    else if (!hash && path.endsWith('index.html') && href === '#installation') {
      // handled by scroll observer
    }
  });
}

/* === SCROLL SPY for index page === */
function initScrollSpy() {
  const sections = document.querySelectorAll('section[id]');
  if (!sections.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        document.querySelectorAll('.sidebar-nav a').forEach(a => {
          a.classList.remove('active');
          if (a.getAttribute('href') === '#' + id) {
            a.classList.add('active');
          }
        });
      }
    });
  }, {
    rootMargin: '-80px 0px -60% 0px',
    threshold: 0
  });

  sections.forEach(s => observer.observe(s));
}

/* === INIT === */
document.addEventListener('DOMContentLoaded', () => {
  highlightCode();
  initCopyButtons();
  setActiveSidebarLink();
  initScrollSpy();
});
