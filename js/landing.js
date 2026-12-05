(() => {
  const paths = {
    heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"/>',
    code: '<path d="m8 6-6 6 6 6m8-12 6 6-6 6m-2-15-4 18"/>',
    arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
    arrowup: '<path d="M6 18 18 6M7 6h11v11"/>',
    play: '<circle cx="12" cy="12" r="9"/><path d="m10 8 6 4-6 4z"/>',
    menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
    close: '<path d="m5 5 14 14M19 5 5 19"/>',
    pin: '<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2.4"/>',
    activity: '<path d="M3 3v17h18M6 15l4-5 4 2 6-7"/>',
    route: '<circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M9 6h7a3 3 0 0 1 0 6H8a3 3 0 0 0 0 6h7"/>',
    book: '<path d="M12 6C9 4 6 4 2 5v14c4-1 7-1 10 1 3-2 6-2 10-1V5c-4-1-7-1-10 1Zm0 0v14"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v5m10-5v5M3 10h18m-13 4h2m4 0h2m-8 3h2"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    triangle: '<path d="m3 19 9-15 9 15H3Zm3-1h3v-3"/>',
    atom: '<ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(-35 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(35 12 12)"/><circle cx="12" cy="12" r="1"/>',
    globe: '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
    award: '<circle cx="12" cy="9" r="6"/><path d="m8 14-2 8 6-4 6 4-2-8"/>',
    sun: '<circle cx="12" cy="12" r="5"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>'
  };
  const icon = name => '<svg viewBox="0 0 24 24" aria-hidden="true">' + paths[name] + '</svg>';
  document.querySelectorAll('[data-icon]').forEach(node => { node.innerHTML = icon(node.dataset.icon); });
  const menu = document.querySelector('#mobilemenu');
  const toggle = document.querySelector('.menu-launch');
  function showMenu(open) {
    menu.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    toggle.firstElementChild.innerHTML = icon(open ? 'close' : 'menu');
  }
  toggle.addEventListener('click', () => showMenu(menu.hidden));
  menu.addEventListener('click', e => { if (e.target.closest('a')) showMenu(false); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !menu.hidden) { showMenu(false); toggle.focus(); }
  });
  matchMedia('(min-width:1101px)').addEventListener('change', e => { if (e.matches) showMenu(false); });
  document.querySelectorAll('#cursos details').forEach(active => {
    active.addEventListener('toggle', () => {
      if (active.open) document.querySelectorAll('#cursos details[open]').forEach(other => { if (other !== active) other.open = false; });
    });
  });
  // Pointer proximity: soft emphasis before a card is directly hovered.
  if (matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches) {
    document.querySelectorAll('.plans,.sponsor-grid').forEach(grid => {
      const cards = [...grid.querySelectorAll('article')];
      let frame = 0;
      const reset = () => cards.forEach(card => card.classList.remove('is-near'));
      grid.addEventListener('pointermove', e => {
        if (e.pointerType === 'touch') return;
        cancelAnimationFrame(frame);
        const x = e.clientX, y = e.clientY;
        frame = requestAnimationFrame(() => {
          let closest = null, distance = Infinity;
          cards.forEach(card => {
            const r = card.getBoundingClientRect();
            const d = Math.hypot(Math.max(r.left-x,0,x-r.right),Math.max(r.top-y,0,y-r.bottom));
            if(d < distance) { closest = card; distance = d; }
          });
          cards.forEach(card => card.classList.toggle('is-near',card === closest && distance < 48));
        });
      });
      grid.addEventListener('pointerleave', () => {cancelAnimationFrame(frame);reset();});
    });
  }
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) { entry.target.classList.add('l-revealed'); observer.unobserve(entry.target); }
      });
    }, {threshold:.12});
    document.querySelectorAll('.sectionintro,.steps article,.coursegrid,.featureduo article,.impact,.sponsor-intro,.sponsor-card,.sponsor-thanks').forEach(el => observer.observe(el));
  }
})();
