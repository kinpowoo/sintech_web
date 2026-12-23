/* SinTech shared language switcher.
 * - Detects the browser language from navigator.language(s); Chinese -> zh-CN, everything else -> English.
 * - English is the built-in default in the HTML, so the page stays English even without JS.
 * - A manual choice is remembered in localStorage; "auto" follows the browser language again.
 */
(function () {
  var STORAGE_KEY = 'sintech-lang';
  var root = document.documentElement;

  function readSaved() {
    try {
      var value = localStorage.getItem(STORAGE_KEY);
      return value === 'zh-CN' || value === 'en' || value === 'auto' ? value : 'auto';
    } catch (e) {
      return 'auto';
    }
  }

  function save(value) {
    try {
      localStorage.setItem(STORAGE_KEY, value);
    } catch (e) {
      /* ignore unavailable storage */
    }
  }

  function browserLanguage() {
    var list = (navigator.languages && navigator.languages.length)
      ? navigator.languages
      : [navigator.language || navigator.userLanguage || 'en'];
    var first = String(list[0] || 'en');
    // zh-CN, zh-TW, zh-Hans, zh... all map to Simplified Chinese copy.
    return /^zh(?:-|$)/i.test(first) ? 'zh-CN' : 'en';
  }

  function resolve() {
    var saved = readSaved();
    return saved === 'auto' ? browserLanguage() : saved;
  }

  function applyLanguage(lang) {
    var isZh = lang === 'zh-CN';
    root.lang = isZh ? 'zh-CN' : 'en';

    // Explicitly show only the active language (never render both at once).
    var active = isZh ? 'zh' : 'en';
    var blocks = document.querySelectorAll('[data-lang]');
    for (var b = 0; b < blocks.length; b++) {
      blocks[b].hidden = blocks[b].getAttribute('data-lang') !== active;
    }

    var titles = document.querySelectorAll('[data-title-en][data-title-zh]');
    for (var i = 0; i < titles.length; i++) {
      document.title = titles[i].getAttribute(isZh ? 'data-title-zh' : 'data-title-en');
    }

    var metas = document.querySelectorAll('[data-meta-en][data-meta-zh]');
    for (var j = 0; j < metas.length; j++) {
      metas[j].setAttribute('content', metas[j].getAttribute(isZh ? 'data-meta-zh' : 'data-meta-en'));
    }

    var labels = document.querySelectorAll('[data-label-en][data-label-zh]');
    for (var k = 0; k < labels.length; k++) {
      labels[k].setAttribute('aria-label', labels[k].getAttribute(isZh ? 'data-label-zh' : 'data-label-en'));
    }

    var current = document.querySelector('.language-current');
    if (current) current.textContent = isZh ? '简体中文' : 'English';

    var select = document.querySelector('.language-select');
    if (select) {
      select.value = readSaved();
      select.setAttribute('aria-label', isZh ? '网站语言' : 'Website language');
    }
  }

  function init() {
    var select = document.querySelector('.language-select');
    if (select) {
      select.value = readSaved();
      select.addEventListener('change', function () {
        save(select.value);
        applyLanguage(resolve());
      });
    }
    applyLanguage(resolve());

    // Keep "auto" in sync when the browser language changes (rare, but cheap).
    window.addEventListener('languagechange', function () {
      if (readSaved() === 'auto') applyLanguage(browserLanguage());
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();