/* ==============================
   KRIS WHATSAPP ATTACKER - vip.js
   VIP dashboard: load recovery texts from data/recovery-text.json
   Provide search, category filter, copy text, and history.
   Demo uses local session; real permissions should be backend.
   ============================== */

(() => {
  const qs = (s) => document.querySelector(s);
  const qsa = (s) => Array.from(document.querySelectorAll(s));



  const DATA_URL = 'data/recovery-text.json';

  function escapeHtml(str) {
    return (str || '')
      .replaceAll('&', '&amp;')
      .replaceAll('<', '<')
      .replaceAll('>', '>')
      .replaceAll('"', '"')
      .replaceAll("'", '&#039;');
  }

  async function loadData() {
    const res = await fetch(DATA_URL, { cache: 'no-store' });
    if (!res.ok) throw new Error('Failed to load recovery texts');
    const base = await res.json();

    // Data recovery hanya dari sumber file (diupdate oleh Admin via dashboard).
    // Jika Admin mem-publish konten, penyimpanannya seharusnya mengubah file/data asli.
    // Pada project ini, overlay history dihapus dari sisi VIP untuk menghilangkan teks demo.

    const items = Array.isArray(base.items) ? base.items : [];
    return { items };
  }

  function getLoggedVipEmail() {
    return localStorage.getItem('vipEmail') || 'vip-member';
  }





  function setStatus(statusText) {
    const el = qs('#vip-status');
    if (el) el.textContent = statusText;
  }

  function setProfile(profileObj) {
    const el = qs('#vip-profile');
    if (!el) return;
    el.textContent = profileObj ? JSON.stringify(profileObj, null, 2) : '—';
  }

  function uniqueCategories(items) {
    const set = new Set(items.map(i => i.category).filter(Boolean));
    return [...set].sort((a,b)=>a.localeCompare(b));
  }

  async function init() {
    // Requirement: proteksi VIP dashboard via localStorage
    const vipLogin = localStorage.getItem('vipLogin');
    if(vipLogin !== 'true'){
      window.location.href = 'login.html';
      return;
    }

    const vipEmail = localStorage.getItem('vipEmail') || getLoggedVipEmail();

    const joinedAt = localStorage.getItem('vipJoinedAt');
    const lastUpdate = null;

    setStatus('Belum ada data tersedia.');

    // update member header
    qs('#vip-email') && (qs('#vip-email').textContent = vipEmail);


    const searchEl = qs('#vip-search');
    const categoryEl = qs('#vip-category');
    const listEl = qs('#vip-recovery-list');
    const historyEl = qs('#vip-history');
    const copyBtn = qs('#vip-copy-random');
    const countEl = qs('#vip-count');

    const raw = await loadData();
    const items = Array.isArray(raw.items) ? raw.items : [];

    if (countEl) countEl.textContent = String(items.length);

    // Fill categories
    const cats = uniqueCategories(items);
    cats.forEach(c => {
      const opt = document.createElement('option');
      opt.value = c;
      opt.textContent = c;
      categoryEl.appendChild(opt);
    });

      // Profil member menampilkan data dari sistem.
      // Jika tidak ada data tersimpan, tampilkan placeholder.
      setProfile(null);


    let filtered = items;
    let selectedId = items[0]?.id;

    function renderList() {
      if (!listEl) return;
      listEl.innerHTML = '';

      const selected = (id) => id === selectedId;

      filtered.forEach((it) => {
        const card = document.createElement('div');
        card.className = 'feature-card';
        card.style.padding = '16px';
        card.style.borderColor = selected(it.id) ? 'rgba(57,255,20,.38)' : 'rgba(57,255,20,.14)';
        card.style.background = selected(it.id)
          ? 'linear-gradient(180deg, rgba(57,255,20,.12), rgba(7,18,25,.40))'
          : 'rgba(7,18,25,.40)';

        card.innerHTML = `
          <div style="display:flex; justify-content:space-between; gap:12px; flex-wrap:wrap;">
            <div>
              <div style="font-weight:1000; letter-spacing:.2px;">${escapeHtml(it.title)}</div>
              <div class="help" style="margin-top:6px;">Kategori: <b style="color:rgba(57,255,20,.95)">${escapeHtml(it.category)}</b></div>
              <div class="help" style="margin-top:4px;">Updated: ${escapeHtml(it.updatedAt || '')}</div>
            </div>
            <div style="display:flex; align-items:center; gap:10px;">
              <button type="button" class="btn btn-ghost" data-pick="${escapeHtml(it.id)}">Pilih</button>
              <button type="button" class="btn btn-neon" data-copy="${escapeHtml(it.id)}">Copy</button>
            </div>
          </div>

          <div style="margin-top:12px;">
            <div class="help" style="margin-top:0;">Preview teks:</div>
            <pre style="margin:8px 0 0; white-space:pre-wrap; font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace; color:rgba(207,233,216,.92); background: rgba(4,10,14,.35); border:1px solid rgba(57,255,20,.12); padding:12px; border-radius:16px;">${escapeHtml(it.text).slice(0, 700)}${it.text.length>700?'\n...':''}</pre>
          </div>
        `;

        listEl.appendChild(card);
      });
    }

    function renderHistory() {
      if (!historyEl) return;
      const sorted = [...items].sort((a,b)=> String(b.updatedAt||'').localeCompare(String(a.updatedAt||'')));
      historyEl.innerHTML = '';
      sorted.forEach(it => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td>${escapeHtml(it.updatedAt || '-')}</td>
          <td>${escapeHtml(it.title || '-')}</td>
          <td>${escapeHtml(it.category || '-')}</td>
        `;
        historyEl.appendChild(tr);
      });
    }

    function applyFilters() {
      const q = (searchEl?.value || '').trim().toLowerCase();
      const cat = categoryEl?.value || 'all';

      filtered = items.filter(it => {
        const hitQ = !q || (it.title || '').toLowerCase().includes(q) || (it.category || '').toLowerCase().includes(q);
        const hitCat = cat === 'all' || it.category === cat;
        return hitQ && hitCat;
      });
    }

    async function copyTextById(id) {
      const it = items.find(x => x.id === id);
      if (!it) return;
      const text = it.text;

      try {
        await navigator.clipboard.writeText(text);
      } catch {
        // fallback
        const ta = document.createElement('textarea');
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
      }

      setStatus(`Copied: ${it.title}`);
      setTimeout(() => setStatus('VIP Aktif'), 1200);

      try{
        if(window.KRISTOAST && typeof window.KRISTOAST.show === 'function'){
          window.KRISTOAST.show('✓ Template Disalin', 'ok');
        }
      }catch{}

    }

    // Delegated events
    listEl?.addEventListener('click', (e) => {
      const btnPick = e.target.closest('button[data-pick]');
      const btnCopy = e.target.closest('button[data-copy]');

      if (btnPick) {
        selectedId = btnPick.getAttribute('data-pick');
        renderList();
        return;
      }

      if (btnCopy) {
        const id = btnCopy.getAttribute('data-copy');
        selectedId = id;
        renderList();
        copyTextById(id);
      }
    });

    if (copyBtn) {
      copyBtn.addEventListener('click', () => {
        if (!selectedId) return;
        copyTextById(selectedId);
      });
    }

    searchEl?.addEventListener('input', () => {
      applyFilters();
      selectedId = filtered[0]?.id;
      renderList();
    });

    categoryEl?.addEventListener('change', () => {
      applyFilters();
      selectedId = filtered[0]?.id;
      renderList();
    });

    // Init
    renderHistory();
    applyFilters();
    selectedId = filtered[0]?.id;
    renderList();

    // Logout
    const logout = qs('#vip-logout');
    logout?.addEventListener('click', (e) => {
      e.preventDefault();

      // Requirement: clear exactly specified keys (VIP only)
      localStorage.removeItem('vipLogin');
      localStorage.removeItem('vipEmail');


      try{
        if(window.KRISTOAST && typeof window.KRISTOAST.show === 'function'){
          window.KRISTOAST.show('✓ Berhasil Logout', 'ok');
        } else {
          alert('Berhasil Logout');
        }
      }catch{
        alert('Berhasil Logout');
      }

      setTimeout(() => {
        window.location.href = 'login.html';
      }, 350);
    });

  }

  document.addEventListener('DOMContentLoaded', init);
})();

