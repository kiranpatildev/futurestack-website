const header = document.querySelector('.careers-role .site-header');

if (header) {
  const toggle = header.querySelector('.menu-toggle');
  const nav = header.querySelector('.main-nav');
  const disclosures = [...header.querySelectorAll('.nav-disclosure > button')];

  function setExpanded(button, open) {
    button.setAttribute('aria-expanded', String(open));
    document.getElementById(button.getAttribute('aria-controls')).hidden = !open;
  }

  function close() {
    for (const button of disclosures) setExpanded(button, false);
    nav.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open navigation');
  }

  toggle.addEventListener('click', () => {
    if (nav.classList.contains('is-open')) return close();
    nav.classList.add('is-open');
    toggle.setAttribute('aria-expanded', 'true');
    toggle.setAttribute('aria-label', 'Close navigation');
  });

  for (const button of disclosures) {
    button.addEventListener('click', () => {
      const opening = button.getAttribute('aria-expanded') === 'false';
      for (const other of disclosures) setExpanded(other, opening && button === other);
    });
  }

  header.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    const open = disclosures.find((button) => button.getAttribute('aria-expanded') === 'true');
    if (open) {
      setExpanded(open, false);
      open.focus();
    } else if (nav.classList.contains('is-open')) {
      close();
      toggle.focus();
    }
  });
  header.addEventListener('focusout', (event) => {
    if (event.relatedTarget && !header.contains(event.relatedTarget)) close();
  });
  document.addEventListener('pointerdown', (event) => {
    if (!header.contains(event.target)) close();
  });
  document.documentElement.classList.add('role-chrome-ready');
}
