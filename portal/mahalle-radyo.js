/* Yalnız portal. Oyun sesleri ve müzik tercihleri ayrı kalır. */
(() => {
  'use strict';
  const hoparlor = document.querySelector('.ust [data-sound-toggle]');
  if (!hoparlor || !window.HrafelTemalar || !window.KuzgunAudioProfiles || !(window.AudioContext || window.webkitAudioContext)) return;
  const kok = document.documentElement, en = kok.lang === 'en';
  const ad = en ? 'Street radio' : 'Mahalle radyosu';
  const {okey, nobet} = window.KuzgunAudioProfiles;
  const kutu = document.createElement('div');
  kutu.className = 'mahalle-radyo';
  kutu.innerHTML = '<button class="radyo-ac" type="button" aria-controls="radyo-panel" aria-expanded="false"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="2" y="8" width="20" height="13" rx="3"/><path d="M5 8 19 2M5 13h5m-5 4h5"/><circle cx="16" cy="14.5" r="3"/></svg></button><section id="radyo-panel" hidden><div><strong></strong><button type="button" class="radyo-kapat">×</button></div><p aria-live="polite"></p><button type="button" class="radyo-cal"></button><label><span></span><input type="range" min="0" max="100"><output></output></label></section>';
  hoparlor.after(kutu);
  const bul = s => kutu.querySelector(s);
  const ac = bul('.radyo-ac'), panel = bul('section'), dugme = bul('.radyo-cal'), ses = bul('input');
  ac.title = ad; ac.setAttribute('aria-label', ad); panel.setAttribute('aria-label', ad);
  bul('strong').textContent = ad;
  bul('.radyo-kapat').setAttribute('aria-label', en ? 'Close' : 'Kapat');
  bul('span').textContent = en ? 'Volume' : 'Ses';
  let acik = false, hata = false;
  const muzik = window.HrafelTemalar({gunduz:okey.music, gece:nobet.music}, () => {
    acik = false; hata = true; yenile();
  }, {gunduz:okey.loop, gece:nobet.loop});
  ses.value = muzik.duzey;
  ses.oninput = () => { muzik.ayarla(ses.valueAsNumber); bul('output').textContent = ses.value + '%'; };
  function yenile() {
    const sessiz = hoparlor.getAttribute('aria-pressed') !== 'true';
    const gece = kok.dataset.vakit === 'gece';
    if (sessiz) acik = false;
    if (acik) muzik.cal(gece ? 'gece' : 'gunduz');
    else muzik.dur();
    dugme.disabled = sessiz;
    dugme.textContent = sessiz ? (en ? 'Sound is off' : 'Ses kapalı') : acik ? (en ? 'Stop' : 'Durdur') : (en ? 'Play' : 'Dinle');
    ac.classList.toggle('yayinda', acik);
    ac.setAttribute('aria-label', ad + (acik ? (en ? ' · Playing' : ' · Çalıyor') : ''));
    bul('p').textContent = hata ? (en ? 'Could not load. Try again.' : 'Yüklenemedi. Yeniden dene.') :
      gece ? (en ? 'Night · Jazz at the park' : 'Gece · Jazz at the park') : (en ? 'Day · Saz by Chen' : 'Gündüz · Chen’den saz');
    bul('output').textContent = ses.value + '%';
  }
  function goster(gor) {
    panel.hidden = !gor;
    ac.setAttribute('aria-expanded', String(gor));
    if (gor) (dugme.disabled ? bul('.radyo-kapat') : dugme).focus({preventScroll:true});
  }
  ac.onclick = () => goster(panel.hidden);
  bul('.radyo-kapat').onclick = () => { goster(false); ac.focus(); };
  dugme.onclick = () => { hata = false; acik = !acik; yenile(); };
  document.addEventListener('click', e => { if (!kutu.contains(e.target)) goster(false); });
  kutu.addEventListener('keydown', e => { if (e.key === 'Escape') { goster(false); ac.focus(); } });
  const izle = new MutationObserver(yenile);
  izle.observe(kok, {attributes:true, attributeFilter:['data-vakit']});
  izle.observe(hoparlor, {attributes:true, attributeFilter:['aria-pressed']});
  yenile();
})();
