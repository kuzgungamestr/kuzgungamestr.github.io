(() => {
  const key = 'kuzgun-language-v1';
  const url = new URL(location.href);
  const home = url.pathname === '/' && !url.hash && !url.search;
  let saved;
  try { saved = localStorage.getItem(key); } catch {}
  // Only replay a deliberate choice. A first visit keeps the requested URL.
  if (home && saved === 'en' && !/bot|crawler|spider/i.test(navigator.userAgent)) {
    window.kuzgunChangingLanguage = true;
    location.replace(new URL('/en/', url).href);
    return;
  }
  function bind() {
    const group = document.querySelector?.('.langline .klang');
    if (group && home && !['tr','en'].includes(saved) && /^en(-|$)/i.test(navigator.language)) {
      const tip = document.createElement('span');
      tip.id = 'suggest';
      const choice = document.createElement('a');
      choice.lang = 'en';
      choice.href = '/en/';
      choice.textContent = 'Play in English';
      tip.append(choice);
      group.before(tip);
    }
    for (const link of document.querySelectorAll('.klang a, #suggest a')) {
      if (!document.body.classList.contains('portal-home')) {
        link.search = location.search;
        link.hash = location.hash;
      }
      link.addEventListener('click', () => {
        try { localStorage.setItem(key, link.lang); }
        catch {
          if (link.pathname === '/') link.search = '?lang=tr';
        }
      });
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bind);
  else bind();
})();
