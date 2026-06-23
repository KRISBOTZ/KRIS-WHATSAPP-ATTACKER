/* ==============================
   KRIS WHATSAPP ATTACKER - admin.js
   Admin dashboard CRUD

   Requirement targets:
   - Kelola VIP (Tambah/Edit/Hapus/Cari/Status Aktif-Nonaktif)
   - Kelola Konten Recovery (Tambah/Edit/Hapus/Publish)
   ============================== */

(() => {
  // Requirement: proteksi Admin dashboard via localStorage saja (tanpa role sessionStorage)
  const adminLogin = localStorage.getItem('adminLogin');
  if(adminLogin !== 'true'){
    window.location.href = 'login.html';
    return;
  }




  const qs = (s) => document.querySelector(s);

  const qsa = (s) => Array.from(document.querySelectorAll(s));

  const DATA_URL = 'data/recovery-text.json';

  // localStorage keys
  const LS_VIPS = 'kris_admin_vips';
  // VIP pendaftaran/vip status (from register-vip/payment-vip)
  // Keep this separate to not break existing admin CRUD demo.
  const LS_VIPS_PENDING = 'kris_vips_pending';

  const LS_RECOVERY_OVERLAY = 'kris_admin_recovery_overlay';
  const LS_LOGIN_HISTORY = 'kris_admin_login_history';
  const LS_SETTINGS = 'kris_admin_settings';


  // session role key set by js/login.js
  const ADMIN_SESSION_ROLE = 'kris_logged_role';

  // --------- helpers ---------
  function escapeHtml(str) {
    return (str || '')
      .replaceAll('&', '&amp;')
      .replaceAll('<', '<')
      .replaceAll('>', '>')
      .replaceAll('"', '"')
      .replaceAll("'", '&#039;');
  }

  function toast(message, kind = 'info') {
    try {
      if (window.KRISTOAST && typeof window.KRISTOAST.show === 'function') {
        window.KRISTOAST.show(message, kind);
        return;
      }
    } catch {}
    // fallback
    try { alert(message); } catch {}
  }

  function getToastFlag(key) {
    try { return sessionStorage.getItem(key); } catch { return null; }
  }

  function clearToastFlag(key) {
    try { sessionStorage.removeItem(key); } catch {}
  }



  function safeJsonParse(raw, fallback) {
    try {
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function uid(prefix = 'id') {
    return `${prefix}-${Math.random().toString(16).slice(2)}-${Date.now()}`;
  }

  function nowISO() {
    return new Date().toISOString().slice(0, 10);
  }

  // --------- storage ---------
  function getVips() {
    return safeJsonParse(localStorage.getItem(LS_VIPS), []);
  }

  function setVips(vips) {
    localStorage.setItem(LS_VIPS, JSON.stringify(vips));
  }

  function getOverlayRecovery() {
    return safeJsonParse(localStorage.getItem(LS_RECOVERY_OVERLAY), []);
  }

  function setOverlayRecovery(items) {
    localStorage.setItem(LS_RECOVERY_OVERLAY, JSON.stringify(items));
  }

  function getLoginHistory() {
    return safeJsonParse(localStorage.getItem(LS_LOGIN_HISTORY), []);
  }

  function pushLoginHistory(entry) {
    const arr = getLoginHistory();
    arr.unshift(entry);
    localStorage.setItem(LS_LOGIN_HISTORY, JSON.stringify(arr.slice(0, 30)));
  }

  function getSettings() {
    return safeJsonParse(localStorage.getItem(LS_SETTINGS), {
      siteTitle: 'KRIS WHATSAPP ATTACKER',
      whatsapp: '0857-8255-4720',
      instagram: '@krisdesignreal23',
      email: 'krisdesign0@gmail'
    });
  }

  function setSettings(settings) {
    localStorage.setItem(LS_SETTINGS, JSON.stringify(settings));
  }

  // --------- data merge ---------
  async function loadBaseRecovery() {
    const res = await fetch(DATA_URL, { cache: 'no-store' });
    if (!res.ok) throw new Error('Failed to load recovery-text.json');
    return await res.json();
  }

  function mergeRecovery(baseItems, overlayItems) {
    const byId = new Map();
    (baseItems || []).forEach((i) => byId.set(i.id, i));
    (overlayItems || []).forEach((i) => byId.set(i.id, i));
    return [...byId.values()];
  }

  // --------- UI render ---------
  function renderVipTable(vips, { searchText = '', statusFilter = 'all' } = {}, { page = 1, pageSize = 8 } = {}) {
    if (!Array.isArray(vips)) vips = [];

    const tbody = qs('#vip-table-body');
    if (!tbody) return;

    const q = (searchText || '').trim().toLowerCase();

    const filtered = vips.filter((v) => {
      const hit =
        !q ||
        (v.name || '').toLowerCase().includes(q) ||
        (v.email || '').toLowerCase().includes(q);
      const st = statusFilter;
      const hitStatus =
        st === 'all' ||
        (st === 'active' ? v.active === true : v.active === false);
      return hit && hitStatus;
    });

    const sorted = [...filtered].sort((a, b) => String(b.registeredAt || '').localeCompare(String(a.registeredAt || '')));

    const total = sorted.length;
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    const safePage = Math.min(Math.max(1, page), totalPages);

    const startIdx = (safePage - 1) * pageSize;
    const pageRows = sorted.slice(startIdx, startIdx + pageSize);

    tbody.innerHTML = '';

    pageRows.forEach((v) => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${escapeHtml(v.name || '-')}</td>
        <td>${escapeHtml(v.email || '-')}</td>
        <td>${escapeHtml(v.registeredAt || '-')}</td>
        <td>
          <span class="badge-pill ${v.active ? 'ok' : 'off'}">${v.active ? 'Aktif' : 'Nonaktif'}</span>
        </td>
        <td>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button class="btn btn-ghost" type="button" data-action="edit" data-id="${escapeHtml(v.id)}">Edit</button>
            <button class="btn btn-ghost" type="button" data-action="del" data-id="${escapeHtml(v.id)}">Hapus</button>
            <button class="btn btn-neon" type="button" data-action="toggle" data-id="${escapeHtml(v.id)}">Toggle</button>
          </div>
        </td>
      `;
      tbody.appendChild(tr);
    });

    const info = qs('.page-info');
    if (info) info.textContent = `Hal ${safePage} / ${totalPages}`;

    const prevBtn = qs('.pagination .page-btn[data-page="prev"]');
    const nextBtn = qs('.pagination .page-btn[data-page="next"]');
    if (prevBtn) prevBtn.disabled = safePage <= 1;
    if (nextBtn) nextBtn.disabled = safePage >= totalPages;
  }


  function renderRecoveryTable(items) {
    const tbody = qs('#recovery-table-body');
    if (!tbody) return;
    tbody.innerHTML = '';

    const sorted = [...items].sort((a, b) => String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')));

    sorted.forEach((it) => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${escapeHtml(it.title || '-')}</td>
        <td>${escapeHtml(it.category || '-')}</td>
        <td>${escapeHtml(it.updatedAt || '-')}</td>
        <td>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button class="btn btn-ghost" type="button" data-action="edit-rt" data-id="${escapeHtml(it.id)}">Edit</button>
            <button class="btn btn-ghost" type="button" data-action="del-rt" data-id="${escapeHtml(it.id)}">Hapus</button>
          </div>
        </td>
      `;
      tbody.appendChild(tr);
    });
  }

  function renderLoginHistory(list) {
    const tbody = qs('#login-history-body');
    if (!tbody) return;
    tbody.innerHTML = '';

    const sorted = [...list].sort((a, b) => String(b.at || '').localeCompare(String(a.at || '')));
    sorted.forEach((h) => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${escapeHtml(h.at || '-')}</td>
        <td>${escapeHtml(h.role || '-')}</td>
        <td>${escapeHtml(h.email || '-')}</td>
      `;
      tbody.appendChild(tr);
    });
  }

  function ensureDefaultsForUI() {
    // Overlay might be empty; that is ok.
    // Settings inputs rely on existing DOM.
    const inputs = {
      title: qs('#set-title'),
      whatsapp: qs('#set-whatsapp'),
      instagram: qs('#set-instagram'),
      email: qs('#set-email')
    };

    const s = getSettings();
    if (inputs.title) inputs.title.value = s.siteTitle || '';
    if (inputs.whatsapp) inputs.whatsapp.value = s.whatsapp || '';
    if (inputs.instagram) inputs.instagram.value = s.instagram || '';
    if (inputs.email) inputs.email.value = s.email || '';
  }

  // --------- init + wiring ---------
  function ensureAdminRole() {
    const role = sessionStorage.getItem(ADMIN_SESSION_ROLE);
    if (role !== 'admin') {
      const el = qs('#admin-status');
      if (el) el.textContent = 'Session tidak valid. Silakan login Admin dulu.';
      return false;
    }
    return true;
  }

  function wireLogout() {
    const btn = qs('#admin-logout');
    if (!btn) return;
    btn.addEventListener('click', (e) => {
      e.preventDefault();

      try { localStorage.removeItem('adminLogin'); } catch {}
      try { localStorage.removeItem('adminEmail'); } catch {}
      try { localStorage.removeItem('kris_admin_session_demo'); } catch {}


      toast('✓ Logout Berhasil', 'ok');
      window.location.href = 'login.html';

    });
  }


  function wireVipSection() {
    const vipQ = qs('#vip-q');
    const vipStatus = qs('#vip-search-status');
    const btnAdd = qs('#vip-add-btn');
    const btnReset = qs('#vip-reset-btn');

    const addName = qs('#vip-add-name');
    const addEmail = qs('#vip-add-email');

    let currentSearchText = '';
    let currentStatus = 'all';

    const state = {
      page: 1,
      pageSize: 8
    };

    const refreshStats = (vips) => {
      const activeVip = (vips || []).filter(v => v && v.active === true).length;
      const overlay = getOverlayRecovery();

      const overlayLen = (overlay || []).length;

      const statVip = qs('#stat-vip-active');
      const statTemplate = qs('#stat-total-template');
      const statLoginToday = qs('#stat-login-today');
      const statSystemOnline = qs('#stat-system-online');

      if (statVip) statVip.textContent = String(activeVip);

      // Total Template = base templates + overlay templates
      (async () => {
        try {
          const res = await loadBaseRecovery();
          const baseItems = (res && res.items) ? res.items : [];
          const totalTemplate = (baseItems || []).length + overlayLen;
          if (statTemplate) statTemplate.textContent = String(totalTemplate);
        } catch {
          if (statTemplate) statTemplate.textContent = String(overlayLen);
        }
      })();

      // Login hari ini dari riwayat akses

      try {
        const history = getLoginHistory();
        const today = new Date().toISOString().slice(0, 10);
        const countToday = (history || []).filter(h => String(h.at || '').slice(0, 10) === today).length;
        if (statLoginToday) statLoginToday.textContent = String(countToday);
      } catch {}

      if (statSystemOnline) statSystemOnline.textContent = 'ONLINE';
    };

    const refresh = () => {
      const vips = getVips();
      renderVipTable(vips, { searchText: currentSearchText, statusFilter: currentStatus }, { page: state.page, pageSize: state.pageSize });
      refreshStats(vips);
    };


    vipQ?.addEventListener('input', () => {
      currentSearchText = vipQ.value || '';
      state.page = 1;
      refresh();
    });

    vipStatus?.addEventListener('change', () => {
      currentStatus = vipStatus.value || 'all';
      state.page = 1;
      refresh();
    });

    qsa('.pagination .page-btn[data-page]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const action = btn.getAttribute('data-page');
        if (action === 'prev') state.page -= 1;
        if (action === 'next') state.page += 1;
        refresh();
      });
    });


    btnAdd?.addEventListener('click', () => {
      const name = (addName?.value || '').trim();
      const email = (addEmail?.value || '').trim();
      if (!name || !email) {
        toast('Nama dan Email wajib diisi', 'bad');
        return;
      }
      const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email));
      if (!emailOk) {
        toast('Format email tidak valid', 'bad');
        return;
      }

      const vips = getVips();
      const newVip = {
        id: uid('vip'),
        name,
        email,
        registeredAt: nowISO(),
        active: true
      };
      vips.unshift(newVip);
      setVips(vips);

      addName.value = '';
      addEmail.value = '';
      toast('✓ VIP Berhasil Ditambahkan', 'ok');
      state.page = 1;
      refresh();
    });


    btnReset?.addEventListener('click', () => {
      if (addName) addName.value = '';
      if (addEmail) addEmail.value = '';
      if (vipQ) vipQ.value = '';
      if (vipStatus) vipStatus.value = 'all';
      currentSearchText = '';
      currentStatus = 'all';
      refresh();
    });

    // delegated actions
    qs('#vip-table-body')?.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-action]');
      if (!btn) return;

      const action = btn.getAttribute('data-action');
      const id = btn.getAttribute('data-id');

      const vips = getVips();
      const idx = vips.findIndex((x) => x.id === id);
      if (idx < 0) return;

      if (action === 'del') {
        if (!confirm('Hapus VIP ini?')) return;
        vips.splice(idx, 1);
        setVips(vips);
        toast('✓ VIP Berhasil Dihapus', 'ok');
        state.page = 1;
        refresh();
      }

      if (action === 'toggle') {
        vips[idx].active = !vips[idx].active;
        setVips(vips);
        refresh();
      }

      if (action === 'edit') {
        const name = prompt('Edit Nama', vips[idx].name || '');
        if (name === null) return;
        const email = prompt('Edit Email', vips[idx].email || '');
        if (email === null) return;
        const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim());
        if (!emailOk) {
          toast('Format email tidak valid', 'bad');
          return;
        }
        vips[idx].name = name.trim();
        vips[idx].email = email.trim();
        setVips(vips);
        refresh();
      }

    });

    refresh();
  }

  function wireRecoverySection() {
    const rtId = qs('#rt-id');
    const rtTitle = qs('#rt-title');
    const rtCategory = qs('#rt-category');
    const rtText = qs('#rt-text');

    const btnSave = qs('#rt-save-btn');
    const btnPublish = qs('#rt-publish-btn');
    const btnReset = qs('#rt-reset-btn');

    const reloadAndRender = async () => {
      const base = await loadBaseRecovery();
      const overlay = getOverlayRecovery();
      const merged = mergeRecovery(base.items || [], overlay);

      renderRecoveryTable(merged);
    };

    // initial render
    reloadAndRender().catch(() => {
      // ignore for demo
    });

    // delegated edit/del from table
    qs('#recovery-table-body')?.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-action]');
      if (!btn) return;
      const action = btn.getAttribute('data-action');
      const id = btn.getAttribute('data-id');

      // Determine item from merged view
      (async () => {
        const base = await loadBaseRecovery();
        const overlay = getOverlayRecovery();
        const merged = mergeRecovery(base.items || [], overlay);
        const it = merged.find((x) => x.id === id);
        if (!it) return;

        if (action === 'edit-rt') {
          if (rtId) rtId.value = it.id;
          if (rtTitle) rtTitle.value = it.title || '';
          if (rtCategory) rtCategory.value = it.category || '';
          if (rtText) rtText.value = it.text || '';
        }

        if (action === 'del-rt') {
          if (!confirm('Hapus teks ini dari overlay? (base tidak diubah)')) return;
          const overlayNow = getOverlayRecovery();
          const filtered = overlayNow.filter((x) => x.id !== id);
          setOverlayRecovery(filtered);
          reloadAndRender();
        }
      })();
    });

    btnSave?.addEventListener('click', async () => {
      const id = (rtId?.value || '').trim();
      const title = (rtTitle?.value || '').trim();
      const category = (rtCategory?.value || '').trim();
      const text = (rtText?.value || '').trim();

      if (!title || !category || !text) {
        toast('Judul, Kategori, dan Teks wajib diisi');
        return;
      }

      // Save into overlay (draft-like). Publish makes dashboard VIP update.
      const overlay = getOverlayRecovery();
      const existsIdx = overlay.findIndex((x) => x.id === id);

      const item = {
        id: id || uid('rt'),
        title,
        category,
        text,
        updatedAt: nowISO()
      };

      if (existsIdx >= 0) overlay[existsIdx] = item;
      else overlay.unshift(item);

      setOverlayRecovery(overlay);

      if (rtId && !rtId.value) rtId.value = item.id;
      await reloadAndRender();
      toast('Tersimpan ke overlay (draft)');
    });

    // Publish: same as save (demo) but updates updatedAt.
    btnPublish?.addEventListener('click', async () => {
      // In this demo, publish just ensures the overlay is updated with updatedAt.
      btnSave?.click();
      toast('✓ Template diperbarui', 'ok');
    });


    btnReset?.addEventListener('click', () => {
      if (rtId) rtId.value = '';
      if (rtTitle) rtTitle.value = '';
      if (rtCategory) rtCategory.value = '';
      if (rtText) rtText.value = '';
    });
  }

  function wireSettingsSection() {
    const btnSave = qs('#set-save-btn');
    const btnReset = qs('#set-reset-btn');

    const siteTitle = qs('#set-title');
    const whatsapp = qs('#set-whatsapp');
    const instagram = qs('#set-instagram');
    const email = qs('#set-email');

    btnSave?.addEventListener('click', () => {
      const next = {
        ...getSettings(),
        siteTitle: (siteTitle?.value || '').trim(),
        whatsapp: (whatsapp?.value || '').trim(),
        instagram: (instagram?.value || '').trim(),
        email: (email?.value || '').trim()
      };
      setSettings(next);
      toast('Pengaturan tersimpan');
    });

    btnReset?.addEventListener('click', () => {
      const defaults = {
        siteTitle: 'KRIS WHATSAPP ATTACKER',
        whatsapp: '0857-8255-4720',
        instagram: '@krisdesignreal23',
        email: 'krisdesign0@gmail'
      };
      if (siteTitle) siteTitle.value = defaults.siteTitle;
      if (whatsapp) whatsapp.value = defaults.whatsapp;
      if (instagram) instagram.value = defaults.instagram;
      if (email) email.value = defaults.email;
      setSettings(defaults);
  toast('Pengaturan reset');
    });
  }

  function wireLoginHistory() {
    const btn = qs('#admin-status');
    void btn;

    const history = getLoginHistory();
    renderLoginHistory(history);
  }

  function maybeLogLogin() {
    // demo: record login when admin dashboard loads
    // (login.js already sets session; we log on load)
    const role = sessionStorage.getItem(ADMIN_SESSION_ROLE);
    if (role !== 'admin') return;

    // email is not available in admin.js demo; store generic
    pushLoginHistory({
      at: new Date().toISOString().slice(0, 19).replace('T', ' '),
      role: 'admin',
      email: 'admin'
    });
  }

  // --------- boot ---------
  function wireAdminLoadingProgress() {
    const loader = qs('#app-loader');
    if (!loader) return;

    // Show admin-specific progress text (2-3 seconds)
    const lines = qsa('#app-loader .tline');
    const bar = qs('#app-loader .loader-bar span');
    if (bar) bar.style.animationDuration = '1.1s';

    const t1 = lines[0];
    const t2 = lines[1];
    const t3 = lines[2];
    if (t1) t1.innerHTML = 'Initializing <span class="neon">ADMIN PANEL</span>...';
    if (t2) t2.textContent = 'Loading VIP Database...';
    if (t3) t3.textContent = 'Connecting Secure Server...';

    const endText = () => {
      try {
        const l = qsa('#app-loader .tline');
        if (l[2]) l[2].textContent = 'Access Granted';
      } catch {}
    };

    const total = 2400;
    const start = performance.now();

    const step = () => {
      const elapsed = performance.now() - start;
      const progress = Math.min(1, elapsed / total);
      if (bar) {
        // tweak bar position for visual feedback
        const pct = (progress * 100).toFixed(0);
        bar.style.width = Math.min(100, Math.max(10, progress * 35)) + '%';
        bar.style.opacity = String(0.65 + progress * 0.35);
      }

      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        endText();
        // Fade out smooth
        setTimeout(() => {
          if (!loader) return;
          loader.style.transition = 'opacity 420ms ease, transform 420ms ease';
          loader.style.opacity = '0';
          loader.style.transform = 'scale(1.02)';
          setTimeout(() => {
            try { loader.remove(); } catch {}
          }, 460);
        }, 260);
      }
    };

    requestAnimationFrame(step);
  }

  function wireToastFlags() {
    if (getToastFlag('admin_toast_login') === '1') {
      toast('✓ Login Berhasil', 'ok');
      clearToastFlag('admin_toast_login');
    }
  }

  function init() {
    ensureAdminRole();

    wireAdminLoadingProgress();
    wireToastFlags();

    wireLogout();
    ensureDefaultsForUI();
    maybeLogLogin();
    wireLoginHistory();

    wireVipSection();
    wireRecoverySection();
    wireSettingsSection();
  }

  document.addEventListener('DOMContentLoaded', init);
})();


