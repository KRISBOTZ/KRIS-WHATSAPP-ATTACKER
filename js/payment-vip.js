/* ==============================
   KRIS WHATSAPP ATTACKER - payment-vip.js
   VIP payment upload flow (client-side demo)
   - Read last VIP registration id from localStorage
   - Upload proof (dataURL) with preview
   - Update VIP status:
       MENUNGGU VERIFIKASI ADMIN
   - Show success message
   ============================== */

(() => {
  const qs = (s) => document.querySelector(s);

  const LS_VIPS = 'kris_vips_pending';
  const LS_LAST_ID = 'kris_last_vip_id';

  const paySave = qs('#pay-save');
  const input = qs('#pay-bukti');
  const previewImg = qs('#pay-preview');
  const hint = qs('#pay-hint');
  const msgEl = qs('#payment-msg');

  let pendingProof = null;

  function setMsg(t, kind='info'){
    if(!msgEl) return;
    msgEl.textContent = t;
    msgEl.style.color = kind === 'bad' ? 'rgba(255,59,59,.95)' : 'rgba(134,168,154,.95)';
  }

  function safeJsonParse(raw, fallback){
    try{ return raw ? JSON.parse(raw) : fallback; }catch{ return fallback; }
  }

  function normalizeStatusAfterPayment(){
    return 'MENUNGGU VERIFIKASI ADMIN';
  }

  function getVips(){
    return safeJsonParse(localStorage.getItem(LS_VIPS), []);
  }

  function setVips(vips){
    localStorage.setItem(LS_VIPS, JSON.stringify(vips));
  }

  document.addEventListener('DOMContentLoaded', () => {
    // Tombol WhatsApp Admin (dengan pesan otomatis)
    const sendWaBtn = qs('#sendWhatsappBtn');

    function openVipWaAdminWithProofGate(){
      const show = (m, kind='info') => {
        try{
          if(window.KRISTOAST && typeof window.KRISTOAST.show === 'function'){
            window.KRISTOAST.show(m, kind);
            return;
          }
        }catch(e){}
        try{ window.alert(m); }catch(e){}
      };

      // Gate bukti: wajib upload pada form (file) atau ada pending proof di state
      const fileSelected = !!(input && input.files && input.files[0]);
      const pendingOk = !!pendingProof && !!pendingProof.dataUrl;
      if(!fileSelected && !pendingOk){
        show('Silakan upload bukti pembayaran terlebih dahulu.', 'bad');
        return;
      }

      // ambil data vip terakhir
      const lastIdNow = localStorage.getItem(LS_LAST_ID);
      let vip = null;
      try{
        const vips = getVips();
        vip = vips.find(v => v && v.id === lastIdNow) || null;
      }catch(e){ vip = null; }

      const nama = vip?.nama || '';
      const email = vip?.email || '';
      const nomor = vip?.whatsapp || '';
      const layanan = 'VIP';

      const text = `Halo Admin KRIS WHATSAPP ATTACKER\n\nSaya sudah melakukan pembayaran.\n\nNama : ${nama}\nEmail : ${email}\nNomor WhatsApp : ${nomor}\nLayanan : ${layanan}\n\nMohon dilakukan verifikasi pembayaran.\n\nTerima kasih.`;

      show('Mengalihkan ke WhatsApp...', 'info');
      if(window.KRISWHATSAPP && typeof window.KRISWHATSAPP.openWhatsAppAdmin === 'function'){
        setTimeout(() => window.KRISWHATSAPP.openWhatsAppAdmin(text), 1000);
        return;
      }

      const url = `https://wa.me/6285782554720?text=${encodeURIComponent(text)}`;
      setTimeout(() => window.open(url, '_blank', 'noopener,noreferrer'), 1000);
    }

    sendWaBtn?.addEventListener('click', (e) => {
      e.preventDefault();
      openVipWaAdminWithProofGate();
    });


    const lastId = localStorage.getItem(LS_LAST_ID);
    if(!lastId){
      setMsg('Tidak ada data pendaftaran VIP. Silakan daftar dulu.', 'bad');
      if(paySave) paySave.disabled = true;
      return;
    }

    input?.addEventListener('change', () => {
      const file = input.files && input.files[0];
      if(!file) return;

      const okTypes = ['image/jpeg','image/png','image/jpg','image/webp'];
      if(!okTypes.includes(file.type)){
        if(hint) hint.textContent = 'Format tidak didukung. Gunakan JPG/PNG/JPEG/WEBP.';
        if(previewImg){ previewImg.style.display = 'none'; previewImg.removeAttribute('src'); }
        input.value = '';
        pendingProof = null;
        return;
      }

      const reader = new FileReader();
      reader.onload = () => {
        pendingProof = {
          name: file.name,
          type: file.type,
          size: file.size,
          dataUrl: String(reader.result || '')
        };

        if(previewImg){
          previewImg.src = pendingProof.dataUrl;
          previewImg.style.display = 'block';
        }
        if(hint) hint.textContent = 'Preview siap: ' + file.name;
      };
      reader.readAsDataURL(file);
    });

    paySave?.addEventListener('click', () => {

      if(!pendingProof){
        alert('Silakan upload bukti pembayaran dulu.');
        return;
      }

      const lastIdNow = localStorage.getItem(LS_LAST_ID);

      if(!lastIdNow){
        setMsg('Tidak ada ID pendaftaran VIP. Silakan daftar ulang.', 'bad');
        return;
      }



      const vips = getVips();
      const idx = vips.findIndex(v => v && v.id === lastIdNow);
      if(idx < 0){
        setMsg('Data VIP tidak ditemukan. Daftar ulang jika perlu.', 'bad');
        return;
      }

      vips[idx].bukti = {
        filename: pendingProof.name,
        mimeType: pendingProof.type,
        size: pendingProof.size,
        dataUrl: pendingProof.dataUrl
      };
      vips[idx].tanggalPembayaran = new Date().toISOString().slice(0,10);
      vips[idx].status = normalizeStatusAfterPayment();

      setVips(vips);

      setMsg('Pendaftaran Berhasil. Pembayaran Sedang Diverifikasi. Silakan tunggu konfirmasi Admin.', 'ok');

      // optional clear proof selection
      pendingProof = null;
    });
  });
})();

