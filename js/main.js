/* ================================
   KRIS WHATSAPP ATTACKER - main.js
   Shared UI utilities: loader, matrix effect, smooth UI.
   ================================ */

(() => {
  const LOADER_KEY = 'kris_loader_done_v1';

  const qs = (s, el = document) => el.querySelector(s);
  const qsa = (s, el = document) => Array.from(el.querySelectorAll(s));

  // ===== Loading Screen =====
  const loader = qs('#app-loader');
  const lineEls = qsa('.tline');

  const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function showLoaderSequence() {
    if (!loader) return;

    const already = sessionStorage.getItem(LOADER_KEY) || localStorage.getItem(LOADER_KEY);
    if (already === '1') {
      loader.style.display = 'none';
      return;
    }

    loader.style.display = 'grid';

    // Animate lines in a hacker terminal style
    lineEls.forEach((el, idx) => {
      el.style.transition = `transform 600ms ease ${idx * 230}ms, opacity 600ms ease ${idx * 230}ms, filter 600ms ease ${idx * 230}ms`;
      el.style.opacity = '0';
      el.style.transform = 'translateY(8px)';
      el.style.filter = 'blur(2px)';
      setTimeout(() => {
        el.style.opacity = '0.9';
        el.style.transform = 'translateY(0)';
        el.style.filter = 'blur(0)';
      }, idx * 230);
    });

    // VIP page loader should feel faster; allow ~0.9–1.4s total on first visit
    const isVipPage = (location && location.pathname && String(location.pathname).includes('vip.html'));
    const duration = prefersReduced ? 800 : (isVipPage ? 1000 : 3600);
    setTimeout(() => {

      loader.style.transition = 'opacity 380ms ease, transform 380ms ease';
      loader.style.opacity = '0';
      loader.style.transform = 'scale(1.02)';
      setTimeout(() => {
        loader.remove();
      }, 420);
      sessionStorage.setItem(LOADER_KEY, '1');
      localStorage.setItem(LOADER_KEY, '1');
    }, duration);
  }

  // ===== Mobile menu toggle =====
  function wireMobileMenu() {
    const toggle = qs('.nav-toggle');
    const menu = qs('#mobile-menu');
    if (!toggle || !menu) return;

    toggle.addEventListener('click', () => {
      const isHidden = menu.hasAttribute('hidden');
      menu.toggleAttribute('hidden', !isHidden);
      toggle.setAttribute('aria-expanded', String(isHidden));
    });

    qsa('.mobile-link').forEach(a => {
      a.addEventListener('click', () => {
        if (!menu.hasAttribute('hidden')) {
          menu.setAttribute('hidden', '');
          toggle.setAttribute('aria-expanded', 'false');
        }
      });
    });
  }

  // ===== Matrix “particles” canvas (lightweight) =====
  function initMatrixCanvas() {
    const bg = qs('#bg-matrix');
    if (!bg || prefersReduced) return;

    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.position = 'absolute';
    canvas.style.inset = '0';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    bg.appendChild(canvas);

    const ctx = canvas.getContext('2d', { alpha: true });
    const DPR = Math.min(window.devicePixelRatio || 1, 2);

    let w, h;
    let columns;
    let drops;

    function resize() {
      const rect = bg.getBoundingClientRect();
      w = Math.max(1, Math.floor(rect.width));
      h = Math.max(1, Math.floor(rect.height));
      canvas.width = Math.floor(w * DPR);
      canvas.height = Math.floor(h * DPR);
      canvas.style.width = w + 'px';
      canvas.style.height = h + 'px';
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);

      columns = Math.floor(w / 16);
      drops = new Array(columns).fill(0).map(() => Math.floor(Math.random() * h / 16));
    }

    const chars = 'アイウエオカキクケコサシスセソタチツテト0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

    function frame() {
      ctx.clearRect(0, 0, w, h);
      // subtle fade
      ctx.fillStyle = 'rgba(0,0,0,0.04)';
      ctx.fillRect(0, 0, w, h);

      for (let i = 0; i < columns; i++) {
        const x = i * 16;
        const y = drops[i] * 16;

        const glyph = chars[Math.floor(Math.random() * chars.length)];
        ctx.fillStyle = Math.random() > 0.92 ? 'rgba(0,255,153,0.85)' : 'rgba(57,255,20,0.72)';
        ctx.font = '13px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, Liberation Mono, Courier New, monospace';
        ctx.fillText(glyph, x, y);

        if (y > h + 20 && Math.random() > 0.96) {
          drops[i] = 0;
        } else {
          drops[i]++;
        }
      }
      requestAnimationFrame(frame);
    }

    resize();
    window.addEventListener('resize', resize, { passive: true });
    requestAnimationFrame(frame);
  }

  // ===== Terminal typing effect (used on some pages) =====
  function typeTerminal(el, text, speed = 22) {
    if (!el) return;
    if (prefersReduced) {
      el.textContent = text;
      return;
    }
    el.textContent = '';
    let i = 0;
    const run = () => {
      if (i >= text.length) return;
      el.textContent += text.charAt(i);
      i++;
      setTimeout(run, speed);
    };
    run();
  }

  // Expose for page scripts
  window.KRISUI = { typeTerminal };

  // Bootstrap
  // ===== WhatsApp Admin helper + Floating Chat =====
  const ADMIN_NUMBER_RAW = '0857-8255-4720';
  const ADMIN_NUMBER_INTL = '6285782554720';

  function buildWaAdminUrl(text){
    const base = `https://wa.me/${ADMIN_NUMBER_INTL}`;
    if(!text) return base;
    return `${base}?text=${encodeURIComponent(text)}`;
  }

  function showToast(message, kind='info'){
    try{
      if(window.KRISTOAST && typeof window.KRISTOAST.show === 'function'){
        window.KRISTOAST.show(message, kind);
        return;
      }
    }catch(e){}
    // fallback
    try{ window.alert(message); }catch(e){}
  }

  function openWhatsAppAdmin(text){
    showToast('Mengalihkan ke WhatsApp...', 'info');
    const url = buildWaAdminUrl(text);
    window.setTimeout(() => {
      window.open(url, '_blank', 'noopener,noreferrer');
    }, 1000);
  }

  function getLocal(orderKey){
    try{
      const raw = localStorage.getItem(orderKey);
      return raw ? JSON.parse(raw) : null;
    }catch(e){
      return null;
    }
  }

  function normalizeTextField(v){
    if(v === undefined || v === null) return '';
    return String(v).trim();
  }

  // Expose for other page scripts
  window.KRISWHATSAPP = {
    ADMIN_NUMBER_RAW,
    ADMIN_NUMBER_INTL,
    openWhatsAppAdmin,
    buildWaAdminUrl
  };

  function ensureFloatingChat(){
    if(document.getElementById('kris-floating-wa')) return;

    const el = document.createElement('a');
    el.id = 'kris-floating-wa';
    el.href = '#';
    el.setAttribute('aria-label', 'Chat Admin WhatsApp');
    el.style.position = 'fixed';
    el.style.right = '16px';
    el.style.bottom = '18px';
    el.style.zIndex = '400';
    el.style.display = 'grid';
    el.style.placeItems = 'center';
    el.style.width = '56px';
    el.style.height = '56px';
    el.style.borderRadius = '18px';
    el.style.border = '1px solid rgba(57,255,20,.35)';
    el.style.background = 'rgba(7,18,25,.72)';
    el.style.backdropFilter = 'blur(12px)';
    el.style.color = 'rgba(0,255,153,.95)';
    el.style.textDecoration = 'none';
    el.style.boxShadow = '0 22px 80px rgba(0,0,0,.55)';
    el.style.fontWeight = '1000';
    el.textContent = '💬';

    const label = document.createElement('span');
    label.textContent = 'Chat Admin';
    label.style.position = 'absolute';
    label.style.right = '64px';
    label.style.bottom = '10px';
    label.style.padding = '10px 12px';
    label.style.borderRadius = '14px';
    label.style.border = '1px solid rgba(57,255,20,.25)';
    label.style.background = 'rgba(7,18,25,.78)';
    label.style.color = 'rgba(207,233,216,.95)';
    label.style.fontSize = '13px';
    label.style.whiteSpace = 'nowrap';
    label.style.transform = 'scale(.98)';
    label.style.opacity = '0';
    label.style.pointerEvents = 'none';
    label.style.transition = 'opacity 160ms ease, transform 160ms ease';
    el.appendChild(label);

    el.addEventListener('mouseenter', () => {
      label.style.opacity = '1';
      label.style.transform = 'scale(1)';
    });
    el.addEventListener('mouseleave', () => {
      label.style.opacity = '0';
      label.style.transform = 'scale(.98)';
    });

    el.addEventListener('click', (e) => {
      e.preventDefault();
      openWhatsAppAdmin('');
    });

    document.body.appendChild(el);
  }

  function pad2(n){ return String(n).padStart(2,'0'); }

  function formatWibDateTime(d){
    const days = ['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'];
    // WIB = UTC+7
    const utcMs = d.getTime() + (d.getTimezoneOffset()*60000);
    const wibMs = utcMs + (7*60*60*1000);
    const wib = new Date(wibMs);
    const dayName = days[wib.getUTCDay()];
    const yyyy = wib.getUTCFullYear();
    const mm = pad2(wib.getUTCMonth()+1);
    const dd = pad2(wib.getUTCDate());
    // Indonesian month names
    const months = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
    const monthName = months[wib.getUTCMonth()];
    const hours = pad2(wib.getUTCHours());
    const mins = pad2(wib.getUTCMinutes());
    const secs = pad2(wib.getUTCSeconds());
    return {
      dateText: `${dayName}, ${dd} ${monthName} ${yyyy}`,
      timeText: `${hours}:${mins}:${secs} WIB`,
      fullText: `${dayName}, ${dd} ${monthName} ${yyyy}\n${hours}:${mins}:${secs} WIB`
    };
  }

  function ensureTopClock(){
    // Desktop: inside .topbar, right side
    const desktopHost = document.getElementById('kris-nav-meta');
    if(!desktopHost){
      const top = document.querySelector('.topbar');
      if(top){
        const wrap = document.createElement('div');
        wrap.id = 'kris-nav-meta';
        wrap.style.display = 'flex';
        wrap.style.alignItems = 'center';
        wrap.style.gap = '12px';
        wrap.style.marginLeft = 'auto';
        top.appendChild(wrap);
      }
    }

    // Mobile: below navbar (inside #mobile-menu)
    const mobileHost = document.getElementById('kris-mobile-meta');
    if(!mobileHost){
      const mm = document.getElementById('mobile-menu');
      if(mm){
        const div = document.createElement('div');
        div.id = 'kris-mobile-meta';
        div.style.marginTop = '10px';
        div.style.padding = '10px 12px';
        div.style.borderRadius = '14px';
        div.style.border = '1px solid rgba(57,255,20,.14)';
        div.style.background = 'rgba(4,10,14,.35)';
        div.innerHTML = `
          <div class="kris-online" style="display:flex; align-items:center; gap:10px; font-weight:1000;">
            <span class="online-dot" aria-hidden="true"></span>
            <span id="kris-online-text">🟢 ONLINE</span>
          </div>
          <div class="kris-time" style="margin-top:6px; font-weight:900; color:rgba(207,233,216,.92); font-size:12.5px; white-space:pre-line;" id="kris-clock"></div>
        `;
        mm.appendChild(div);
      }
    }

    const desktopHostNow = document.getElementById('kris-nav-meta');
    if(desktopHostNow && !desktopHostNow.querySelector('#kris-clock')){
      desktopHostNow.innerHTML = `
        <div class="kris-online" style="display:flex; align-items:center; gap:10px;">
          <span class="online-dot" aria-hidden="true"></span>
          <span id="kris-online-text" style="font-weight:1000;">🟢 ONLINE</span>
        </div>
        <div class="kris-time" style="font-weight:900; color:rgba(207,233,216,.92); font-size:12.5px; white-space:pre-line;" id="kris-clock"></div>
      `;
    }
  }

  function startClockAndOnline(){
    ensureTopClock();

    const clockEl = document.getElementById('kris-clock');
    const onlineText = document.getElementById('kris-online-text');

    function tick(){
      const d = new Date();
      const fmt = formatWibDateTime(d);
      if(clockEl){
        // Senin, 23 Juni 2026\n01:45:20 WIB
        clockEl.textContent = `${fmt.dateText}\n${fmt.timeText}`;
      }
      if(onlineText){
        onlineText.textContent = '🟢 ONLINE';
      }
    }

    tick();
    setInterval(tick, 1000);
  }

  document.addEventListener('DOMContentLoaded', () => {
    showLoaderSequence();
    wireMobileMenu();
    initMatrixCanvas();
    ensureFloatingChat();
    startClockAndOnline();
  });
})();




