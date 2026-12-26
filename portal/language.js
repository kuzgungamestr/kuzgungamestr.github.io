// Only the neutral entry point follows browser preferences. Explicit URLs win.
(() => {
  const key = 'kuzgun-language-v1';
  const url = new URL(location.href);
  const home = url.pathname === '/' || url.pathname === '/index.html';
  const entry = home && !url.hash && !url.searchParams.has('oyun');
  const crawler = /bot\b|crawler|spider|GoogleOther|Google-InspectionTool|Google-Site-Verification|Mediapartners-Google/i.test(navigator.userAgent);
  let saved;
  try { saved = localStorage.getItem(key); } catch {}
  const browser = (navigator.language || 'tr').split(/[-_]/)[0].toLowerCase();
  const preferred = ['en', 'tr'].includes(saved) ? saved : browser === 'tr' ? 'tr' : 'en';
  if (entry && !crawler && preferred === 'en' && url.searchParams.get('lang') !== 'tr') {
    url.pathname = '/en/';
    window.kuzgunChangingLanguage = true;
    location.replace(url.href);
    return;
  }
  function bind() {
    for (const link of document.querySelectorAll('.klang a')) {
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
