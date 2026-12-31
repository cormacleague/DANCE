(() => {
  const key = 'dance.theme';
  // The ids stay as they were when a theme is renamed, so saved choices keep working.
  const names = {default:'Alpine Slate', aqua:'Aqua Splash', warm:'Coastal Dune', sage:'Desert Sage', earth:'Red Earth',
    dark:'Spectral Reef', contrast:'High Contrast Light', 'contrast-dark':'High Contrast Dark'};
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
    for (const [value, label] of Object.entries(names)) {
      if (value === 'contrast') picker.append(document.createElement('hr'));
      picker.add(new Option(label, value));
    }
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

// The logo is drawn by brand/make.cjs. Its colors follow the theme. The home page has its own, larger copy.
document.addEventListener('DOMContentLoaded', () => {
  const home = document.querySelector('.lab-home');
  if (home) home.insertAdjacentHTML('afterbegin', /*logo*/'<svg class="logo" viewBox="-3 -11 106 122" aria-hidden="true"><mask id="tract-d" maskUnits="userSpaceOnUse" x="-20" y="-20" width="150" height="140"><path d="M-20 -20H130V120H-20Z" fill="#fff"/><circle cx="79.33" cy="19.01" r="14.5" fill="#000"/></mask><g mask="url(#tract-d)"><path d="M14,20C16.33 20 23 20.04 28 20C33 19.96 40.43 19.86 44 19.77C47.57 19.67 47.49 19.61 49.39 19.42C51.29 19.24 53.17 18.99 55.41 18.65C57.65 18.32 60.19 17.58 62.82 17.41C65.44 17.24 68.69 16.9 71.17 17.62C73.65 18.34 76.25 19.78 77.68 21.74C79.1 23.7 79.63 26.74 79.72 29.37C79.81 32.01 78.83 35.05 78.22 37.54C77.62 40.04 76.68 42.26 76.1 44.34C75.52 46.42 75.14 48.18 74.74 50C74.34 51.82 74.11 53.52 73.69 55.24C73.27 56.95 72.83 58.64 72.21 60.27C71.59 61.9 70.85 63.5 69.98 65C69.11 66.5 68.1 67.95 66.98 69.28C65.86 70.61 64.61 71.87 63.28 72.98C61.95 74.1 60.5 75.11 59 75.98C57.5 76.85 55.89 77.6 54.26 78.19C52.63 78.78 50.92 79.24 49.21 79.54C47.5 79.85 47.53 79.92 44 80C40.47 80.08 33 80 28 80C23 80 16.33 80 14 80" fill="none" stroke="var(--logo-tongue)" stroke-width="8.5"/><path d="M8 0H44A50 50 0 0 1 44 100H8" fill="none" stroke="var(--logo-wall)" stroke-width="8.5"/><path d="M8 0V100" fill="none" stroke="var(--logo-wall)" stroke-width="14" stroke-linecap="round"/></g><circle cx="79.33" cy="19.01" r="11" fill="var(--logo-dot)"/></svg>'/*end*/);
});

document.addEventListener('DOMContentLoaded', () => {
  const menu = document.querySelector('.lab-switch');
  if (!menu) return;
  const trigger = menu.querySelector('summary');
  const links = menu.querySelector('nav');
  const labs = {
    gl02: 'Phrase boundaries',
    gl10: 'Prosody lab',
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
  if (['gl08', 'gl09'].includes(menu.dataset.lab)) ipa.setAttribute('aria-current', 'page');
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
