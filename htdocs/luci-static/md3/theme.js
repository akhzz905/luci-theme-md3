'use strict';

(function () {
  var MODE_KEY = 'md3-theme-mode';
  var COLOR_KEY = 'md3-theme-color';
  var MODES = ['auto', 'light', 'dark'];

  var root = document.documentElement;
  var mql = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

  var ICONS = {
    auto: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 5a7 7 0 0 1 0 14Z" fill="currentColor" stroke="none"/></svg>',
    light: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32 1.41-1.41"/></svg>',
    dark: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z"/></svg>'
  };

  var isZh = /^zh/i.test(root.getAttribute('lang') || '');
  var MODE_LABELS = isZh ? {
    auto: '跟随系统',
    light: '浅色',
    dark: '深色'
  } : {
    auto: 'Auto',
    light: 'Light',
    dark: 'Dark'
  };

  function resolveTheme(mode) {
    if (mode === 'light' || mode === 'dark') return mode;
    return (mql && mql.matches) ? 'dark' : 'light';
  }

  function applyMode(mode) {
    if (MODES.indexOf(mode) === -1) mode = 'auto';
    root.setAttribute('data-theme-mode', mode);
    root.setAttribute('data-theme', resolveTheme(mode));

    var btn = document.getElementById('md3-theme-toggle');
    if (btn) {
      btn.innerHTML = ICONS[mode] || ICONS.auto;
      btn.setAttribute('title', MODE_LABELS[mode] || MODE_LABELS.auto);
      btn.setAttribute('aria-label', MODE_LABELS[mode] || MODE_LABELS.auto);
    }
  }

  function applyColor(color) {
    if (!color || color === 'blue') {
      root.removeAttribute('data-theme-color');
      color = 'blue';
    } else {
      root.setAttribute('data-theme-color', color);
    }

    var opts = document.querySelectorAll('.md3-color-option');
    for (var i = 0; i < opts.length; i++) {
      opts[i].classList.toggle('active', opts[i].getAttribute('data-color') === color);
    }
  }

  function initThemeControls() {
    var savedMode = 'auto';
    var savedColor = 'blue';
    try {
      savedMode = localStorage.getItem(MODE_KEY) || 'auto';
      savedColor = localStorage.getItem(COLOR_KEY) || 'blue';
    } catch (e) {}

    applyMode(savedMode);
    applyColor(savedColor);

    if (mql) {
      var onSysChange = function () {
        var cur = root.getAttribute('data-theme-mode') || 'auto';
        if (cur === 'auto') applyMode('auto');
      };
      if (mql.addEventListener) {
        mql.addEventListener('change', onSysChange);
      } else if (mql.addListener) {
        mql.addListener(onSysChange);
      }
    }

    var toggleBtn = document.getElementById('md3-theme-toggle');
    if (toggleBtn) {
      toggleBtn.addEventListener('click', function () {
        var cur = root.getAttribute('data-theme-mode') || 'auto';
        var next = MODES[(MODES.indexOf(cur) + 1) % MODES.length];
        try { localStorage.setItem(MODE_KEY, next); } catch (e) {}
        applyMode(next);
      });
    }

    var colorBtn = document.getElementById('md3-color-toggle');
    var colorMenu = document.getElementById('md3-color-menu');
    if (colorBtn && colorMenu) {
      colorBtn.addEventListener('click', function (ev) {
        ev.stopPropagation();
        colorMenu.classList.toggle('open');
      });

      colorMenu.addEventListener('click', function (ev) {
        var target = ev.target.closest('.md3-color-option');
        if (!target) return;
        var col = target.getAttribute('data-color') || 'blue';
        try { localStorage.setItem(COLOR_KEY, col); } catch (e) {}
        applyColor(col);
        colorMenu.classList.remove('open');
      });

      document.addEventListener('click', function () {
        colorMenu.classList.remove('open');
      });
    }
  }

  function initDrawer() {
    var drawer = document.getElementById('md3-drawer');
    var scrim = document.getElementById('md3-scrim');
    var toggle = document.getElementById('md3-menu-toggle');
    if (!drawer || !scrim || !toggle) return;

    function openDrawer() {
      drawer.classList.add('open');
      scrim.classList.add('visible');
      toggle.setAttribute('aria-expanded', 'true');
    }

    function closeDrawer() {
      drawer.classList.remove('open');
      scrim.classList.remove('visible');
      toggle.setAttribute('aria-expanded', 'false');
    }

    toggle.addEventListener('click', function () {
      if (drawer.classList.contains('open')) closeDrawer();
      else openDrawer();
    });

    scrim.addEventListener('click', closeDrawer);

    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && drawer.classList.contains('open')) {
        closeDrawer();
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth >= 840 && drawer.classList.contains('open')) {
        closeDrawer();
      }
    });
  }

  function initScrollTopbar() {
    var topbar = document.getElementById('md3-topbar');
    if (!topbar) return;

    var onScroll = function () {
      topbar.classList.toggle('scrolled', window.scrollY > 4);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  var tableScrollCache = {};

  function getTableKey(tbl, index) {
    return tbl.id ? ('id:' + tbl.id) : ('idx:' + index);
  }

  function fixTablePlaceholders(tbl) {
    if (tbl.tagName !== 'TABLE') return;
    var placeholders = tbl.querySelectorAll('tr.placeholder');
    if (!placeholders.length) return;
    var maxCols = 1;
    var rows = tbl.rows;
    for (var r = 0; r < rows.length; r++) {
      if (!rows[r].classList.contains('placeholder') && rows[r].cells.length > maxCols) {
        maxCols = rows[r].cells.length;
      }
    }
    for (var p = 0; p < placeholders.length; p++) {
      var cells = placeholders[p].cells;
      if (cells.length === 1 && cells[0].colSpan < maxCols) {
        cells[0].colSpan = maxCols;
      }
    }
  }

  function wrapWideTables() {
    var tables = document.querySelectorAll('#maincontent .table');
    for (var i = 0; i < tables.length; i++) {
      var tbl = tables[i];
      fixTablePlaceholders(tbl);
      var parent = tbl.parentElement;
      if (!parent || parent.classList.contains('cbi-section-table') || parent.classList.contains('table-wrapper')) {
        continue;
      }

      var key = getTableKey(tbl, i);

      if (parent.classList.contains('md3-table-scroll')) {
        if (tableScrollCache[key] && parent.scrollWidth > parent.clientWidth && parent.scrollLeft === 0) {
          parent.scrollLeft = tableScrollCache[key];
        }
        continue;
      }

      var shouldWrap = (tbl.scrollWidth > parent.clientWidth) ||
        (tbl.id && /^status_/.test(tbl.id)) ||
        (parent.classList.contains('cbi-section') && !tbl.querySelector('.cbi-dropdown'));

      if (shouldWrap) {
        var wrap = document.createElement('div');
        wrap.className = 'md3-table-scroll';
        parent.insertBefore(wrap, tbl);
        wrap.appendChild(tbl);

        (function (w, k) {
          if (tableScrollCache[k] && w.scrollWidth > w.clientWidth) {
            w.scrollLeft = tableScrollCache[k];
          }
          w.addEventListener('scroll', function () {
            if (w.scrollWidth > w.clientWidth) {
              tableScrollCache[k] = w.scrollLeft;
            }
          }, { passive: true });
        })(wrap, key);
      }
    }
  }

  function initTableOverflowGuard() {
    var main = document.getElementById('maincontent');
    if (!main) return;
    wrapWideTables();
    if (window.MutationObserver) {
      var obs = new MutationObserver(function () {
        obs.disconnect();
        wrapWideTables();
        obs.observe(main, { childList: true, subtree: true });
      });
      obs.observe(main, { childList: true, subtree: true });
    }
    window.addEventListener('resize', wrapWideTables);
  }

  function initTooltipViewportGuard() {
    document.addEventListener('tooltip-open', function (ev) {
      var tip = ev.target;
      if (!tip || !tip.classList || !tip.classList.contains('cbi-tooltip')) return;
      var margin = 16;
      var tipRect = tip.getBoundingClientRect();
      if (tipRect.right > window.innerWidth - margin) {
        var target = ev.detail && ev.detail.target;
        var tRect = target && target.getBoundingClientRect ? target.getBoundingClientRect() : null;
        var desiredLeft = tRect
          ? (window.scrollX + tRect.right - tip.offsetWidth)
          : (window.scrollX + window.innerWidth - tip.offsetWidth - margin);
        var maxLeft = window.scrollX + window.innerWidth - tip.offsetWidth - margin;
        var clampedLeft = Math.max(window.scrollX + margin, Math.min(desiredLeft, maxLeft));
        tip.style.left = clampedLeft + 'px';
      }
    });

    document.addEventListener('mouseover', function (ev) {
      var container = ev.target && ev.target.closest ? ev.target.closest('.cbi-tooltip-container') : null;
      if (!container) return;
      var tip = container.querySelector(':scope > .cbi-tooltip');
      if (!tip || !tip.textContent.trim()) return;

      var cRect = container.getBoundingClientRect();
      var tipW = tip.offsetWidth;
      var tipH = tip.offsetHeight;
      var margin = 16;
      var gap = 8;

      var left = cRect.left;
      if (left + tipW > window.innerWidth - margin) {
        left = cRect.right - tipW;
      }
      left = Math.max(margin, Math.min(left, window.innerWidth - tipW - margin));

      var top = cRect.bottom + gap;
      if (top + tipH > window.innerHeight - margin) {
        if (cRect.top - tipH - gap >= margin) {
          top = cRect.top - tipH - gap;
        } else {
          top = Math.max(margin, window.innerHeight - tipH - margin);
        }
      }

      tip.style.setProperty('--md3-tip-left', Math.round(left) + 'px');
      tip.style.setProperty('--md3-tip-top', Math.round(top) + 'px');
      tip.classList.add('md3-tooltip-fixed');
    });
  }

  function init() {
    initThemeControls();
    initDrawer();
    initScrollTopbar();
    initTableOverflowGuard();
    initTooltipViewportGuard();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
