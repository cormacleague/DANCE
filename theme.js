(() => {
  const key = 'dance.theme';
  const names = {default:'Default', warm:'Warm light', dark:'Dark lab'};
  const root = document.documentElement;
  const offline = location.protocol === 'file:';
  const read = () => {
    try { return localStorage.getItem(key) } catch { return null }
  };
  const valid = value => Object.hasOwn(names, value);
  const query = new URLSearchParams(location.search).get('theme');
  const initial = offline && valid(query) ? query : read();
  root.dataset.theme = valid(initial) ? initial : 'default';

  document.addEventListener('DOMContentLoaded', () => {
    const picker = document.querySelector('#labTheme select');
    for (const [value, label] of Object.entries(names)) picker.add(new Option(label, value));
    function carryTheme(link) {
      if (!link || link.protocol !== 'file:' || !link.pathname.endsWith('/index.html') ||
          link.getAttribute('href').startsWith('#')) return;
      const original = link.getAttribute('href');
      const url = new URL(link.href);
      url.searchParams.set('theme', root.dataset.theme);
      link.href = url.href;
      setTimeout(() => { if (link.href === url.href) link.setAttribute('href', original) }, 0);
    }
    // The score editor link can be regenerated after a parameter change.
    if (offline) {
      for (const event of ['click', 'auxclick']) {
        document.addEventListener(event, e => carryTheme(e.target.closest('a[href]')), true);
      }
    }
    function apply(value) {
      const theme = valid(value) ? value : 'default';
      picker.value = theme;
      root.dataset.theme = theme;
      // Local files may have separate storage for each page.
      window.dispatchEvent(new Event('dance-theme'));
    }
    picker.onchange = () => {
      try { localStorage.setItem(key, picker.value) } catch {}
      if (offline) {
        const url = new URL(location.href);
        url.searchParams.set('theme', picker.value);
        try { history.replaceState(history.state, '', url) } catch {}
      }
      apply(picker.value);
    };
    window.addEventListener('storage', e => { if (e.key === key) apply(e.newValue) });
    window.addEventListener('pageshow', e => { if (e.persisted && !offline) apply(read()) });
    apply(root.dataset.theme);
  });
})();
