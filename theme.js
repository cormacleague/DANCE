(() => {
  const key = 'dance.theme';
  const names = {default:'Cool Slate', aqua:'Aqua Splash', warm:'Warm Light', earth:'Red Earth', sage:'Desert Sage',
    dark:'Dark Lab', contrast:'High Contrast'};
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
    // The picker sits at the bottom right, after the page content, so it never covers a control.
    const label = document.querySelector('#labTheme');
    const picker = label.querySelector('select');
    label.prepend('Theme');
    let foot = document.querySelector('footer');
    if (!foot) (document.querySelector('main') || document.body).append(foot = document.createElement('footer'));
    foot.classList.add('site-foot');
    foot.append(label);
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

// The logo is drawn by brand/make.cjs. Its colors follow the theme.
document.addEventListener('DOMContentLoaded', () => {
  const home = document.querySelector('.lab-home, header b');
  if (home) home.insertAdjacentHTML('afterbegin', /*logo*/'<svg class="logo" viewBox="-3 -11 106 122" aria-hidden="true"><path d="M8 0H44A50 50 0 0 1 44 100H8ZM14,19C16.33 19 23 19.04 28 19C33 18.96 40.41 18.87 44 18.79C47.59 18.7 47.61 18.65 49.55 18.51C51.5 18.37 53.42 18.19 55.67 17.94C57.92 17.69 60.45 17.09 63.04 17.02C65.64 16.95 68.81 16.74 71.25 17.53C73.69 18.31 76.24 19.78 77.68 21.74C79.12 23.7 79.72 26.67 79.89 29.28C80.07 31.88 79.23 34.87 78.73 37.36C78.23 39.85 77.41 42.09 76.9 44.2C76.39 46.31 76.06 48.13 75.69 50C75.32 51.87 75.09 53.64 74.67 55.41C74.24 57.18 73.79 58.93 73.15 60.61C72.51 62.29 71.75 63.95 70.85 65.5C69.95 67.05 68.9 68.55 67.75 69.93C66.59 71.3 65.3 72.59 63.93 73.75C62.55 74.9 61.05 75.95 59.5 76.85C57.95 77.74 56.29 78.52 54.6 79.13C52.92 79.74 51.15 80.22 49.38 80.53C47.62 80.84 47.56 80.92 44 81C40.44 81.08 33 81 28 81C23 81 16.33 81 14 81L14 19Z" fill="var(--logo-air)" fill-rule="evenodd"/><path d="M14,19C16.33 19 23 19.04 28 19C33 18.96 40.41 18.87 44 18.79C47.59 18.7 47.61 18.65 49.55 18.51C51.5 18.37 53.42 18.19 55.67 17.94C57.92 17.69 60.45 17.09 63.04 17.02C65.64 16.95 68.81 16.74 71.25 17.53C73.69 18.31 76.24 19.78 77.68 21.74C79.12 23.7 79.72 26.67 79.89 29.28C80.07 31.88 79.23 34.87 78.73 37.36C78.23 39.85 77.41 42.09 76.9 44.2C76.39 46.31 76.06 48.13 75.69 50C75.32 51.87 75.09 53.64 74.67 55.41C74.24 57.18 73.79 58.93 73.15 60.61C72.51 62.29 71.75 63.95 70.85 65.5C69.95 67.05 68.9 68.55 67.75 69.93C66.59 71.3 65.3 72.59 63.93 73.75C62.55 74.9 61.05 75.95 59.5 76.85C57.95 77.74 56.29 78.52 54.6 79.13C52.92 79.74 51.15 80.22 49.38 80.53C47.62 80.84 47.56 80.92 44 81C40.44 81.08 33 81 28 81C23 81 16.33 81 14 81" fill="none" stroke="var(--logo-tongue)" stroke-width="7"/><path d="M8 0H44A50 50 0 0 1 44 100H8" fill="none" stroke="var(--logo-wall)" stroke-width="7"/><path d="M8 0V100" fill="none" stroke="var(--logo-wall)" stroke-width="13" stroke-linecap="round"/><circle cx="79.33" cy="19.01" r="7.5" fill="var(--logo-dot)" stroke="var(--logo-paper)" stroke-width="3"/></svg>'/*end*/);
});

document.addEventListener('DOMContentLoaded', () => {
  const menu = document.querySelector('.lab-switch');
  if (!menu) return;
  const trigger = menu.querySelector('summary');
  const links = menu.querySelector('nav');
  const labs = {
    gl02: 'Phrase boundaries',
    gl03: 'Sharing the jaw',
    gl04: 'Vocal tract shape',
    gl05: 'Gestural coordination',
    gl06: 'Gestural score editor',
    gl07: 'Articulatory setting',
    scope: 'EMA recording viewer'
  };
  for (const [id, name] of Object.entries(labs)) {
    const link = document.createElement('a');
    link.href = '../' + id + '/index.html';
    link.textContent = name;
    if (id === menu.dataset.lab) link.setAttribute('aria-current', 'page');
    links.append(link);
  }
  // The IPA chart is its own area, beside the experiments.
  const ipa = document.createElement('a');
  ipa.className = 'lab-ipa';
  ipa.href = '../gl08/index.html';
  ipa.textContent = 'IPA chart';
  if (menu.dataset.lab === 'gl08') ipa.setAttribute('aria-current', 'page');
  menu.before(ipa);
  const close = () => { menu.open = false };
  document.addEventListener('click', e => {
    if (!menu.contains(e.target)) close();
  });
  document.addEventListener('focusin', e => {
    if (!menu.contains(e.target)) close();
  });
  document.addEventListener('keydown', e => {
    if (menu.open && e.key === 'Escape') {
      close();
      trigger.focus();
    }
  });
  window.addEventListener('pagehide', close);
});
