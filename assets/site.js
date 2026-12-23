(() => {
  const header = document.querySelector('.site-header');
  const button = header.querySelector('.menu-button');
  const nav = header.querySelector('.nav-links');
  const links = [...nav.querySelectorAll('a')];
  const sections = links.map(link => document.querySelector(link.hash));
  const compact = matchMedia('(max-width: 840px), (hover: none) and (pointer: coarse)');

  function setMenu(open) {
    nav.classList.toggle('is-open', open);
    button.setAttribute('aria-expanded', String(open));
    button.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    if (!open) nav.scrollTop = 0;
  }
  function closeMenu() {
    if (nav.classList.contains('is-open')) setMenu(false);
  }
  button.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
  document.addEventListener('click', event => {
    if (!header.contains(event.target) || event.target.closest('a')) closeMenu();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('is-open')) {
      closeMenu();
      button.focus({ preventScroll: true });
    }
  });
  header.addEventListener('focusin', () => header.classList.remove('is-hidden'));
  header.addEventListener('focusout', event => {
    if (event.relatedTarget && !header.contains(event.relatedTarget)) closeMenu();
  });
  compact.addEventListener('change', closeMenu);

  let active = -1;
  function updateSection() {
    const limit = header.offsetHeight + window.innerHeight * .18;
    const bottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
    const next = bottom ? links.length - 1 : sections.findLastIndex(section => section.getBoundingClientRect().top <= limit);
    if (next === active) return;
    links[active]?.removeAttribute('aria-current');
    links[next]?.setAttribute('aria-current', 'location');
    active = next;
  }
  let previous = window.scrollY;
  let pending = false;
  function updateScroll() {
    pending = false;
    const current = Math.max(0, Math.min(window.scrollY, document.documentElement.scrollHeight - innerHeight));
    if (current <= 8 || current < previous) {
      header.classList.remove('is-hidden');
    } else if (current > previous) {
      header.classList.add('is-hidden');
      closeMenu();
    }
    previous = current;
    updateSection();
  }
  window.addEventListener('scroll', () => {
    if (pending) return;
    pending = true;
    requestAnimationFrame(updateScroll);
  }, { passive: true });
  window.addEventListener('resize', updateSection);
  window.addEventListener('pageshow', () => {
    closeMenu();
    previous = window.scrollY;
    header.classList.remove('is-hidden');
    updateSection();
  });
  updateSection();
  document.getElementById('year').textContent = new Date().getFullYear();
})();

(() => {
  const group = document.querySelector('.choices');
  const buttons = [...group.querySelectorAll('button')];
  const reports = buttons.map(button => document.getElementById(button.getAttribute('aria-controls')));

  function select(active) {
    buttons.forEach((button, i) => {
      const pressed = active === button;
      button.setAttribute('aria-pressed', String(pressed));
      reports[i].hidden = !pressed;
    });
  }

  buttons.forEach(button => button.addEventListener('click', () => select(button)));
  group.addEventListener('keydown', event => {
    const dir = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!dir) return;
    event.preventDefault();
    const index = (buttons.indexOf(event.target) + dir + buttons.length) % buttons.length;
    buttons[index].focus();
    select(buttons[index]);
  });
  group.hidden = false;
})();
