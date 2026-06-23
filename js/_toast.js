(() => {
  // Minimal toast system for premium UI.
  // Usage: window.KRISTOAST.show(message, kind)
  const DEFAULTS = {
    kinds: {
      ok: { border: 'rgba(57,255,20,.45)', bg: 'rgba(7,18,25,.62)', fg: 'rgba(57,255,20,.95)' },
      bad: { border: 'rgba(255,59,59,.35)', bg: 'rgba(7,18,25,.62)', fg: 'rgba(255,59,59,.95)' },
      info: { border: 'rgba(0,255,153,.25)', bg: 'rgba(7,18,25,.62)', fg: 'rgba(207,233,216,.95)' },
      neon: { border: 'rgba(57,255,20,.45)', bg: 'rgba(7,18,25,.62)', fg: 'rgba(0,255,153,.95)' },
    },
    durationMs: 2600
  };

  function ensureContainer() {
    let host = document.getElementById('kris-toast-host');
    if (host) return host;
    host = document.createElement('div');
    host.id = 'kris-toast-host';
    host.setAttribute('aria-live', 'polite');
    host.setAttribute('aria-relevant', 'additions');
    host.style.position = 'fixed';
    host.style.right = '14px';
    host.style.bottom = '14px';
    host.style.zIndex = '300';
    host.style.display = 'grid';
    host.style.gap = '10px';
    document.body.appendChild(host);
    return host;
  }

  function createToastEl(message, kind) {
    const k = DEFAULTS.kinds[kind] || DEFAULTS.kinds.info;
    const el = document.createElement('div');
    el.className = 'kris-toast';
    el.style.minWidth = '240px';
    el.style.maxWidth = '360px';
    el.style.borderRadius = '16px';
    el.style.padding = '12px 14px';
    el.style.border = `1px solid ${k.border}`;
    el.style.background = k.bg;
    el.style.backdropFilter = 'blur(12px)';
    el.style.boxShadow = '0 20px 70px rgba(0,0,0,.45)';
    el.style.color = k.fg;
    el.style.fontWeight = '900';
    el.style.letterSpacing = '.2px';
    el.style.transform = 'translateY(8px) scale(.98)';
    el.style.opacity = '0';
    el.style.transition = 'transform 220ms ease, opacity 220ms ease';

    const bar = document.createElement('div');
    bar.style.height = '2px';
    bar.style.borderRadius = '999px';
    bar.style.margin = '0 0 8px 0';
    bar.style.background = k.border;
    el.appendChild(bar);

    const content = document.createElement('div');
    content.style.fontSize = '13px';
    content.style.lineHeight = '1.35';
    content.textContent = message;
    el.appendChild(content);

    requestAnimationFrame(() => {
      el.style.transform = 'translateY(0) scale(1)';
      el.style.opacity = '1';
    });

    return el;
  }

  function show(message, kind = 'info', durationMs = DEFAULTS.durationMs) {
    const host = ensureContainer();
    const el = createToastEl(message, kind);
    host.appendChild(el);

    window.setTimeout(() => {
      el.style.transform = 'translateY(10px) scale(.99)';
      el.style.opacity = '0';
      el.style.transition = 'transform 220ms ease, opacity 220ms ease';
      window.setTimeout(() => {
        try { el.remove(); } catch {}
      }, 240);
    }, durationMs);
  }

  window.KRISTOAST = { show };
})();

