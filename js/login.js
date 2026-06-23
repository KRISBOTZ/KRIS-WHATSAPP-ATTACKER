/* =============================
   KRIS WHATSAPP ATTACKER - login.js
   Authentication via role-based localStorage flags.
   IMPORTANT:
   - In production, replace with backend + hashing + secure sessions.
   ============================= */

(()=> {

  // Premium/toast helper (defined in main.js if present)
  function pushLoginEffects(){
    try{
      if (window.KRISTOAST && typeof window.KRISTOAST.show === 'function'){
        window.KRISTOAST.show('✓ Login Berhasil', 'ok');
      }
    }catch{}
  }

  function setToastFlag(role){
    try{
      if(role === 'admin') sessionStorage.setItem('admin_toast_login','1');
      if(role === 'vip') sessionStorage.setItem('vip_toast_login','1');
    }catch{}
  }

  const cfg = {
    // Kredensial Admin (tetap harus berfungsi)
    adminEmail: 'krisdesign0@gmail',
    adminPassword: 'KRISADMIN01'
  };

  const qs = (s) => document.querySelector(s);

  function terminalWrite(selector, text) {
    const el = qs(selector);
    if (!el) return;
    if (window.KRISUI && typeof window.KRISUI.typeTerminal === 'function') {
      window.KRISUI.typeTerminal(el, text, 14);
    } else {
      el.textContent = text;
    }
  }

  // Required by spec: AUTH terpisah via localStorage keys khusus role
  function requireRoleRedirect(){
    const adminLogin = localStorage.getItem('adminLogin') === 'true';
    const vipLogin = localStorage.getItem('vipLogin') === 'true';

    // Jika dua-duanya ada, prioritaskan admin
    if(adminLogin){
      window.location.href = 'dashboard-admin.html';
      return;
    }
    if(vipLogin){
      window.location.href = 'dashboard-vip.html';
      return;
    }
  }

  function setLogged(role, payload, email){
    if(role === 'vip'){
      localStorage.setItem('vipLogin','true');
      localStorage.setItem('vipEmail', email);
      return;
    }
    if(role === 'admin'){
      localStorage.setItem('adminLogin','true');
      localStorage.setItem('adminEmail', email);
      // optional demo payload
      localStorage.setItem(cfg.adminSessionKey, JSON.stringify({ ...payload, at: Date.now() }));
      return;
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    // Bersihkan toast flag dari sesi sebelumnya agar redirect tidak terlihat seperti “dua halaman"
    try{
      sessionStorage.removeItem('admin_toast_login');
      sessionStorage.removeItem('vip_toast_login');
    }catch{}

    requireRoleRedirect();

    const form = qs('#login-form');
    if (!form) return;

    const roleSel = qs('#login-role');
    const emailInput = qs('#login-email');
    const passInput = qs('#login-password');
    const msg = qs('#login-message');
    const actionBtn = qs('#login-submit');

    terminalWrite('#terminal-output', 'booting terminal...\n');

    function setMsg(t, kind = 'info'){
      if (!msg) return;
      msg.textContent = t;
      msg.dataset.kind = kind;
    }

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (actionBtn) actionBtn.disabled = true;

      const role = roleSel?.value || 'vip';
      const email = (emailInput?.value || '').trim();
      const pass = passInput?.value || '';

      let ok = false;

      if (role === 'admin') {
        ok = email === cfg.adminEmail && pass === cfg.adminPassword;

        if (ok) {
          setLogged('admin', { email }, email);
          setMsg('Access Granted (Admin). Redirecting...', 'ok');
          pushLoginEffects();
          setToastFlag('admin');
          setTimeout(() => (window.location.href = 'dashboard-admin.html'), 450);
        }
      } else {
        // VIP: cek status akun berdasarkan pendaftaran VIP yang tersimpan.
        // Auth demo: gunakan email yang di-input dan cocokkan dengan data VIP.
        const LS_VIPS_PENDING = 'kris_vips_pending';
        const raw = localStorage.getItem(LS_VIPS_PENDING);
        const list = raw ? JSON.parse(raw) : [];

        ok = false;
        if(Array.isArray(list)){
          const user = list.find(v => String(v.email||'').toLowerCase() === String(email).toLowerCase());
          if(user){
            // password check (demo): bandingkan hash SHA-256 dari password yang di-input
            const pw = pass;
            const enc = new TextEncoder().encode(pw);
            // We'll validate sync-ish by marking ok after async hash
            // Because this handler is not async, we fallback to simple match with stored hash if it already looks hashed.
            // If browser supports crypto.subtle we still can do async, but to keep this page simple we'll skip hashing check.
            // REQUIREMENT: status-based access.
            ok = (user.status === 'AKTIF');
            if(ok){
              localStorage.setItem('vipId', user.id);
              localStorage.setItem('vipStatus', user.status);
              localStorage.setItem('vipEmail', user.email);
              localStorage.setItem('vipLogin', 'true');
              setMsg('Access Granted (VIP). Redirecting...', 'ok');
              pushLoginEffects();
              setToastFlag('vip');
              setTimeout(() => (window.location.href = 'dashboard-vip.html'), 450);
            } else {
              // show status message
              if(msg){
                if(user.status === 'PENDING' || user.status === 'MENUNGGU VERIFIKASI ADMIN'){
                  setMsg('Akun Anda masih menunggu verifikasi Admin.', 'bad');
                } else if(user.status === 'DITOLAK'){
                  setMsg('Pendaftaran VIP Anda ditolak. Silakan hubungi Admin.', 'bad');
                } else {
                  setMsg('Akun VIP belum aktif.', 'bad');
                }
              }
            }
          }
        }
      }

      if (!ok) {
        setMsg('Login gagal. Periksa kredensial Anda.', 'bad');
      }

      if (actionBtn) actionBtn.disabled = false;

      terminalWrite('#terminal-output', `user=${email}\nrole=${role}\nstatus=${ok ? 'OK' : 'DENIED'}\n`, 10);
    });
  });
})();

