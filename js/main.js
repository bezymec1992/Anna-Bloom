(() => {
  const body = document.body;
  const menuToggle = document.querySelector('.menu-toggle');
  const mobileMenu = document.querySelector('.mobile-menu');
  const menuOverlay = document.querySelector('.menu-overlay');
  const closeControls = document.querySelectorAll('[data-menu-close]');
  const menuLinks = document.querySelectorAll('.mobile-menu__link');

  const setMenuState = (isOpen) => {
    if (!menuToggle || !mobileMenu || !menuOverlay) return;

    body.classList.toggle('menu-open', isOpen);
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    menuToggle.setAttribute('aria-label', isOpen ? 'Закрыть меню' : 'Открыть меню');
    mobileMenu.setAttribute('aria-hidden', String(!isOpen));
    menuOverlay.setAttribute('aria-hidden', String(!isOpen));
  };

  if (menuToggle) {
    menuToggle.addEventListener('click', () => {
      const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      setMenuState(!isOpen);
    });
  }

  closeControls.forEach((control) => {
    control.addEventListener('click', () => setMenuState(false));
  });

  menuLinks.forEach((link) => {
    link.addEventListener('click', () => setMenuState(false));
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && body.classList.contains('menu-open')) {
      setMenuState(false);
      menuToggle?.focus();
    }
  });

  // Keep the mobile drawer closed if the viewport becomes desktop-sized.
  window.addEventListener('resize', () => {
    if (window.innerWidth > 760 && body.classList.contains('menu-open')) {
      setMenuState(false);
    }
  });

  // Front-end demo form: validate fields and show the requested success state.
  const contactForm = document.querySelector('#contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', (event) => {
      event.preventDefault();
      if (!contactForm.reportValidity()) return;

      const successMessage = contactForm.querySelector('.contact-form__success');
      const submitButton = contactForm.querySelector('button[type="submit"]');
      if (successMessage) {
        successMessage.hidden = false;
        successMessage.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
      if (submitButton) {
        submitButton.textContent = 'SENT ✓';
        submitButton.disabled = true;
      }
      contactForm.reset();
    });
  }
})();
