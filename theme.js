(() => {
  const key = 'dance.theme';
  const names = {default:'Cool Slate', aqua:'Aqua Splash', warm:'Warm Light', dark:'Dark Lab'};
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
