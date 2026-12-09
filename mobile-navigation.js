(() => {
  const mobile = window.matchMedia('(max-width: 760px)');
  const sidebar = document.getElementById('academy-sidebar');
  const toggle = document.getElementById('mobile-course-toggle');
  const menu = document.getElementById('course-menu');
  const main = document.querySelector('main');

  function setOpen(open) {
    sidebar.classList.toggle('menu-open', open);
    toggle.setAttribute('aria-expanded', String(open));
  }

  toggle.addEventListener('click', () => {
    setOpen(toggle.getAttribute('aria-expanded') === 'false');
  });

  menu.addEventListener('click', event => {
    if (mobile.matches && event.target.closest('a')) {
      setOpen(false);
      main.focus({preventScroll: true});
    }
  });

  document.addEventListener('pointerdown', event => {
    if (sidebar.classList.contains('menu-open') && !sidebar.contains(event.target)) setOpen(false);
  });

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && sidebar.classList.contains('menu-open')) {
      setOpen(false);
      toggle.focus();
    }
  });

  mobile.addEventListener('change', () => setOpen(false));
})();
