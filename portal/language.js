(() => {
  const lang = document.documentElement.lang;
  const key = 'kuzgun-language-v1';
  const links = document.querySelectorAll('.klang a');
  for (const link of links) {
    if (!document.querySelector('#suggest')) {
      link.search = location.search;
      link.hash = location.hash;
    }
    link.addEventListener('click', () => {
      try { localStorage.setItem(key, link.lang); } catch {}
    });
  }
  const suggestion = document.querySelector('#suggest');
  if (suggestion) {
    let preferred;
    try { preferred = localStorage.getItem(key); } catch {}
    preferred ||= navigator.language.split('-')[0].toLowerCase();
    if (preferred !== lang && ['tr', 'en'].includes(preferred)) {
      const offer = document.querySelector('.klang a[lang="'+preferred+'"]').cloneNode();
      offer.textContent = preferred === 'en' ? 'Play in English →' : 'Türkçe oyna →';
      offer.addEventListener('click', () => { try { localStorage.setItem(key, preferred); } catch {} });
      suggestion.append(offer);
    }
  }
  const buttons = document.querySelectorAll('[data-save]');
  const prefs = 'kuzgun-portal-preferences-v1';
  function refresh(toggle) {
    if (!buttons.length) return;
    let data;
    try { data = JSON.parse(localStorage.getItem(prefs)) || {}; } catch { data = {}; }
    const ids = new Set(Array.isArray(data.favorites) ? data.favorites : []);
    if (toggle) {
      if (ids.has(toggle)) ids.delete(toggle); else ids.add(toggle);
      data.favorites = [...ids];
      try { localStorage.setItem(prefs, JSON.stringify(data)); } catch { return; }
    }
    for (const b of buttons) {
      const saved = ids.has(b.dataset.save);
      b.textContent = saved ? '★' : '☆';
      b.setAttribute('aria-pressed', String(saved));
    }
  }
  for (const b of buttons) b.onclick = () => refresh(b.dataset.save);
  addEventListener('pageshow', () => refresh());
  addEventListener('storage', () => refresh());
  refresh();
})();
