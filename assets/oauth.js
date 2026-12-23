/* Shared OAuth callback page logic.
 * - Follows the browser language: zh* -> Chinese, everything else -> English (default).
 * - Builds the custom-scheme callback link for the "Open app" pill button.
 * - Shows a friendly error state when the provider returns an `error` parameter.
 */
(function () {
  var root = document.documentElement;

  function detectLanguage() {
    var list = (navigator.languages && navigator.languages.length)
      ? navigator.languages
      : [navigator.language || navigator.userLanguage || 'en'];
    var first = String(list[0] || 'en');
    return /^zh(?:[-_]|$)/i.test(first) ? 'zh-CN' : 'en';
  }

  function applyLanguage(lang, state) {
    var isZh = lang === 'zh-CN';
    root.lang = isZh ? 'zh-CN' : 'en';

    // Explicitly show only the active language (never render both at once).
    var active = isZh ? 'zh' : 'en';
    var blocks = document.querySelectorAll('[data-lang]');
    for (var b = 0; b < blocks.length; b++) {
      blocks[b].hidden = blocks[b].getAttribute('data-lang') !== active;
    }

    var title = document.querySelector('[data-title-en][data-title-zh]');
    if (title) {
      var suffix = state === 'error' ? '-error-' : '-';
      var key = 'data-title' + suffix + (isZh ? 'zh' : 'en');
      document.title = title.getAttribute(key) || title.getAttribute(isZh ? 'data-title-zh' : 'data-title-en');
    }

    var labels = document.querySelectorAll('[data-label-en][data-label-zh]');
    for (var i = 0; i < labels.length; i++) {
      labels[i].setAttribute('aria-label', labels[i].getAttribute(isZh ? 'data-label-zh' : 'data-label-en'));
    }
  }

  function buildCallback() {
    var config = document.querySelector('[data-callback-base]');
    var base = config ? config.getAttribute('data-callback-base') : '';
    if (!base) return '';

    var params = new URLSearchParams(location.search);
    var filter = config.getAttribute('data-callback-filter') || 'all';
    if (filter === 'all') {
      return base + location.search;
    }

    var keys = filter.split(',').map(function (k) { return k.trim(); }).filter(Boolean);
    var out = new URLSearchParams();
    for (var i = 0; i < keys.length; i++) {
      if (params.has(keys[i])) out.set(keys[i], params.get(keys[i]));
    }
    var query = out.toString();
    return query ? base + '?' + query : base;
  }

  function init() {
    var callback = buildCallback();
    var params = new URLSearchParams(location.search);
    var hasError = params.has('error') && params.get('error') !== '';
    var state = hasError ? 'error' : 'success';
    root.setAttribute('data-oauth-state', state);
    applyLanguage(detectLanguage(), state);

    var stateNodes = document.querySelectorAll('[data-state]');
    for (var i = 0; i < stateNodes.length; i++) {
      stateNodes[i].hidden = stateNodes[i].getAttribute('data-state') !== state;
    }

    var openLinks = document.querySelectorAll('[data-open-app]');
    for (var j = 0; j < openLinks.length; j++) {
      openLinks[j].setAttribute('href', callback || '#');
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();