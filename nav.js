// The navigation bar, the same on every page. Each page runs this right after its header, so the bar never flashes in.
// The header's data-page names the page. Experiments are listed only in experiments/index.html.
(() => {
  const bar = document.querySelector('.lab-bar');
  const page = bar.dataset.page, home = page === 'home', root = home ? './' : '../';
  const tools = [
    ['Vocal Tract', 'gl04', ['gl04']],
    ['IPA Chart', 'gl08', ['gl08', 'gl09']],
    ['Prosody Studio', 'gl10', ['gl10']]
  ];
  const experiments = ['gl02', 'gl03', 'gl05', 'gl06', 'gl07'];
  const link = (name, href, current) => `<a href="${href}"${current ? ` aria-current="${current}"` : ''}>${name}</a>`;
  const main = tools.map(([name, id, pages]) => link(name, `${root}${id}/index.html`, pages.includes(page) && 'page')).join('');
  const more = home
    ? link('About', '#about') + link('Sources', '#sources') + link('GitHub ↗', 'https://github.com/cormacleague/DANCE')
    : link('Experiments', root + 'experiments/index.html', page === 'experiments' ? 'page' : experiments.includes(page) && 'true');

  // The logo is drawn by brand/make.cjs. Its colors follow the theme. The home page has its own, larger copy, so its bar has none.
  const brand = bar.querySelector('.lab-home');
  if (home) brand.setAttribute('aria-current', 'page');
  const logo = /*logo*/'<svg class="logo" viewBox="-3 -11 106 122" aria-hidden="true"><mask id="tract-d" maskUnits="userSpaceOnUse" x="-20" y="-20" width="150" height="140"><path d="M-20 -20H130V120H-20Z" fill="#fff"/><circle cx="79.33" cy="19.01" r="14.5" fill="#000"/></mask><g mask="url(#tract-d)"><path d="M14,20C16.33 20 23 20.04 28 20C33 19.96 40.43 19.86 44 19.77C47.57 19.67 47.49 19.61 49.39 19.42C51.29 19.24 53.17 18.99 55.41 18.65C57.65 18.32 60.19 17.58 62.82 17.41C65.44 17.24 68.69 16.9 71.17 17.62C73.65 18.34 76.25 19.78 77.68 21.74C79.1 23.7 79.63 26.74 79.72 29.37C79.81 32.01 78.83 35.05 78.22 37.54C77.62 40.04 76.68 42.26 76.1 44.34C75.52 46.42 75.14 48.18 74.74 50C74.34 51.82 74.11 53.52 73.69 55.24C73.27 56.95 72.83 58.64 72.21 60.27C71.59 61.9 70.85 63.5 69.98 65C69.11 66.5 68.1 67.95 66.98 69.28C65.86 70.61 64.61 71.87 63.28 72.98C61.95 74.1 60.5 75.11 59 75.98C57.5 76.85 55.89 77.6 54.26 78.19C52.63 78.78 50.92 79.24 49.21 79.54C47.5 79.85 47.53 79.92 44 80C40.47 80.08 33 80 28 80C23 80 16.33 80 14 80" fill="none" stroke="var(--logo-tongue)" stroke-width="8.5"/><path d="M8 0H44A50 50 0 0 1 44 100H8" fill="none" stroke="var(--logo-wall)" stroke-width="8.5"/><path d="M8 0V100" fill="none" stroke="var(--logo-wall)" stroke-width="14" stroke-linecap="round"/></g><circle cx="79.33" cy="19.01" r="11" fill="var(--logo-dot)"/></svg>'/*end*/;
  const mark = home ? '' : logo;
  brand.insertAdjacentHTML('afterbegin', mark);
  // On narrow screens DANCE is the menu button, and Home is the first link in the menu. Its logo needs its own mask id.
  bar.insertAdjacentHTML('beforeend',
    `<button class="lab-menu" type="button" aria-expanded="false" aria-controls="labLinks" aria-label="DANCE menu">${mark.replaceAll('tract-d', 'tract-d-menu')}DANCE</button>
    <nav id="labLinks" class="lab-links" aria-label="DANCE">${link('Home', root + 'index.html', home && 'page').replace('<a', '<a class="lab-start"')}${main}${more}</nav>`);

  const menu = bar.querySelector('.lab-menu');
  const open = yes => {
    bar.classList.toggle('open', yes);
    menu.setAttribute('aria-expanded', yes);
  };
  menu.onclick = () => open(!bar.classList.contains('open'));
  bar.querySelector('.lab-links').addEventListener('click', e => { if (e.target.closest('a')) open(false) });
  for (const event of ['pointerdown', 'focusin']) {
    document.addEventListener(event, e => { if (!bar.contains(e.target)) open(false) });
  }
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || !bar.classList.contains('open')) return;
    open(false);
    menu.focus();
  });
  window.addEventListener('pagehide', () => open(false));
})();
