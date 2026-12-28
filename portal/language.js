(() => {
  const key = 'kuzgun-language-v1';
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
