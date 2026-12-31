// Only used on pages which explicitly include a loading screen.
(() => {
  const screen = document.querySelector('[data-kg-loading]');
  if (!screen) return;
  const label = screen.querySelector('[role=status]');
  const bar = screen.querySelector('progress');
  const retry = screen.querySelector('button');
  const slow = setTimeout(() => {
    label.textContent = 'Yükleme sürüyor…';
    retry.hidden = false;
  }, 9000);
  const stop = setTimeout(fail, 25000);
  let finished = false;
  retry.onclick = () => location.reload();
  function finish() {
    finished = true;
    clearTimeout(slow);
    clearTimeout(stop);
  }
  function fail() {
    if (finished) return;
    finish();
    label.textContent = 'Oyun yüklenemedi.';
    retry.hidden = false;
    bar.hidden = true;
  }
  const paint = () => new Promise(resolve => requestAnimationFrame(() => resolve()));
  async function imageReady(image) {
    if (image.decode) {
      try { await image.decode(); } catch {
        if (!image.naturalWidth) throw Error('decode');
      }
    } else if (!image.complete) {
      await new Promise((resolve, reject) => {
        image.addEventListener('load', resolve, {once:true});
        image.addEventListener('error', reject, {once:true});
      });
    }
    if (!image.naturalWidth) throw Error('image');
  }
  window.KuzgunAcilis = async ({app, images, start}) => {
    try {
      const jobs = Array.from(new Set(images), imageReady);
      if (document.fonts) jobs.push(document.fonts.ready);
      bar.max = jobs.length + 1;
      bar.value = 0;
      await Promise.all(jobs.map(job => job.then(() => { if (!finished) bar.value++; })));
      if (finished) return;
      label.textContent = 'Son hazırlıklar…';
      await paint();
      if (finished) return;
      await start();
      await paint();
      if (finished) return;
      finish();
      bar.value = bar.max;
      retry.hidden = true;
      screen.classList.add('kg-ready');
      const reveal = () => {
        if (!screen.isConnected) return;
        screen.remove();
        app.inert = false;
        app.removeAttribute('inert');
        app.removeAttribute('aria-busy');
      };
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) reveal();
      else {
        screen.addEventListener('transitionend', e => {
          if (e.target === screen && e.propertyName === 'opacity') reveal();
        });
        setTimeout(reveal, 240);
      }
    } catch { fail(); }
  };
})();
