(() => {
  const root = document.documentElement;
  const key = 'fabforge-theme';
  let button;
  function apply(dark) {
    root.dataset.theme = dark ? 'dark' : 'light';
    document.querySelector('meta[name="theme-color"]').content = dark ? '#121416' : '#f3f5f7';
    if (button) {
      button.setAttribute('aria-pressed', String(dark));
      button.title = dark ? 'Включить светлую тему' : 'Включить тёмную тему';
      window.dispatchEvent(new Event('themechange'));
    }
  }
  function restore() {
    try { apply(localStorage.getItem(key) === 'dark'); }
    catch { apply(false); }
  }
  restore();
  document.addEventListener('DOMContentLoaded', () => {
    button = document.getElementById('theme');
    apply(root.dataset.theme === 'dark');
    button.onclick = () => {
      apply(root.dataset.theme !== 'dark');
      try { localStorage.setItem(key, root.dataset.theme); } catch {}
    };
  });
  window.addEventListener('storage', e => { if (e.key === key) restore(); });
  window.addEventListener('pageshow', e => { if (e.persisted) restore(); });
})();
