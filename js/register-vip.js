/* ==============================
   KRIS WHATSAPP ATTACKER - register-vip.js
   VIP registration (client-side demo using localStorage)
   - Validate inputs
   - Save VIP with status: PENDING
   - Redirect to payment-vip.html
   ============================== */

(() => {
  const qs = (s) => document.querySelector(s);

  const LS_VIPS = 'kris_vips_pending';

  function escapeHtml(str){
    return (str || '').replaceAll('&','&amp;').replaceAll('<','<').replaceAll('>','>');
  }

  function setMsg(el, text, kind='info'){
    if(!el) return;
    el.textContent = text;
    el.style.color = kind === 'bad' ? 'rgba(255,59,59,.95)' : 'rgba(134,168,154,.95)';
  }

  function isValidEmail(email){
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim());
  }

  function uid(prefix='VIP'){
    const now = new Date();
    const yyyy = now.getFullYear();
    const mm = String(now.getMonth()+1).padStart(2,'0');
    const dd = String(now.getDate()).padStart(2,'0');
    return `${prefix}${yyyy}${mm}${dd}-${Math.random().toString(16).slice(2,6).toUpperCase()}`;
  }

  async function hashPasswordDummy(pw){
    // Demo only: not real security.
    // In production, do hashing on backend.
    const bytes = new TextEncoder().encode(pw);
    const hashBuffer = await crypto.subtle.digest('SHA-256', bytes);
    return Array.from(new Uint8Array(hashBuffer)).map(b=>b.toString(16).padStart(2,'0')).join('');
  }

  function normalizeWhatsApp(s){
    return String(s || '').replaceAll(/\D/g,'');
  }

  document.addEventListener('DOMContentLoaded', () => {
    const form = qs('#vip-register-form');
    const msgEl = qs('#vip-register-msg');

    const fullName = qs('#full-name');
    const email = qs('#email');
    const whatsapp = qs('#whatsapp');
    const password = qs('#password');
    const confirmPassword = qs('#confirm-password');

    const btn = qs('#btn-daftar');

    if(!form) return;

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if(btn) btn.disabled = true;

      const nama = (fullName?.value || '').trim();
      const em = (email?.value || '').trim();
      const wa = normalizeWhatsApp(whatsapp?.value);
      const pw = password?.value || '';
      const pw2 = confirmPassword?.value || '';

      // Validasi: semua wajib
      if(!nama || !em || !wa || !pw || !pw2){
        setMsg(msgEl, 'Semua data wajib diisi.', 'bad');
        if(btn) btn.disabled = false;
        return;
      }

      if(!isValidEmail(em)){
        setMsg(msgEl, 'Format email tidak valid.', 'bad');
        if(btn) btn.disabled = false;
        return;
      }

      if(String(pw).length < 8){
        setMsg(msgEl, 'Password minimal 8 karakter.', 'bad');
        if(btn) btn.disabled = false;
        return;
      }

      if(pw !== pw2){
        setMsg(msgEl, 'Password dan konfirmasi password harus sama.', 'bad');
        if(btn) btn.disabled = false;
        return;
      }

      try{
        const hashed = await hashPasswordDummy(pw);
        const tanggalDaftar = new Date().toISOString().slice(0,10);

        const vip = {
          id: uid('VIP'),
          nama,
          email: em,
          whatsapp: wa,
          password: hashed,
          status: 'PENDING',
          tanggalDaftar,
          tanggalPembayaran: null,
          bukti: null,
          adminNote: null
        };

        const raw = localStorage.getItem(LS_VIPS);
        const list = raw ? JSON.parse(raw) : [];
        list.unshift(vip);
        localStorage.setItem(LS_VIPS, JSON.stringify(list));

        // redirect context
        localStorage.setItem('kris_last_vip_id', vip.id);

        setMsg(msgEl, 'Pendaftaran VIP tersimpan. Mengarahkan ke halaman pembayaran...', 'ok');

        setTimeout(() => {
          window.location.href = 'payment-vip.html';
        }, 350);
      }catch(err){
        setMsg(msgEl, 'Gagal menyimpan pendaftaran. Coba lagi.', 'bad');
      }finally{
        if(btn) btn.disabled = false;
      }
    });
  });
})();

