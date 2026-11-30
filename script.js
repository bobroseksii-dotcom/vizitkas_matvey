// Contact details and form endpoint.
const CONTACT_EMAIL = 'keery552@gmail.com';
const FORM_ENDPOINT = `https://formsubmit.co/ajax/${CONTACT_EMAIL}`;
const SOCIAL_LINKS = {
  vk: 'https://vk.com/',
  max: 'https://max.ru/'
};

const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('.primary-nav');
const navLinks = [...document.querySelectorAll('.nav-link')];

if (menuButton && navigation) {
  menuButton.addEventListener('click', () => {
    const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
    menuButton.setAttribute('aria-expanded', String(!isOpen));
    menuButton.setAttribute('aria-label', isOpen ? 'Открыть меню' : 'Закрыть меню');
    navigation.classList.toggle('is-open', !isOpen);
  });

  navLinks.forEach((link) => link.addEventListener('click', () => {
    navigation.classList.remove('is-open');
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', 'Открыть меню');
  }));
}

const sections = [...document.querySelectorAll('main section[id]')];
if ('IntersectionObserver' in window) {
  const activeObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navLinks.forEach((link) => {
        link.classList.toggle('is-active', link.getAttribute('href') === `#${entry.target.id}`);
      });
    });
  }, { rootMargin: '-35% 0px -55% 0px' });
  sections.forEach((section) => activeObserver.observe(section));
}

const year = document.querySelector('#year');
if (year) year.textContent = new Date().getFullYear();

// Soft section reveals. If reduced motion is enabled, content remains immediately visible.
const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const revealTargets = document.querySelectorAll(
  '.hero-copy, .hero-visual, .section-heading, .about-intro, .about-side, .project-card, .achievements-heading, .achievement-card, .gallery-item, .contact-copy, .contact-form'
);
if ('IntersectionObserver' in window && !reduceMotion) {
  revealTargets.forEach((element) => element.classList.add('reveal'));
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -35px 0px' });
  revealTargets.forEach((element) => revealObserver.observe(element));
} else {
  revealTargets.forEach((element) => element.classList.add('is-visible'));
}

const form = document.querySelector('#contact-form');
const status = document.querySelector('#form-status');
const emailField = document.querySelector('#email');
const submitButton = form?.querySelector('button[type="submit"]');

function setFormMessage(message, state = '') {
  if (!status) return;
  status.textContent = message;
  status.className = `form-status ${state}`.trim();
}

if (form && status && emailField && submitButton) {
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const name = document.querySelector('#name').value.trim();
    const email = emailField.value.trim();
    const message = document.querySelector('#message').value.trim();
    const honey = form.querySelector('[name="_honey"]');

    if (honey && honey.value) return;
    if (name.length < 2) {
      setFormMessage('Введите имя не короче двух символов.', 'error');
      document.querySelector('#name').focus();
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setFormMessage('Проверьте email: укажите адрес в формате name@example.com.', 'error');
      emailField.focus();
      return;
    }
    if (message.length < 5) {
      setFormMessage('Добавьте сообщение (не менее пяти символов).', 'error');
      document.querySelector('#message').focus();
      return;
    }

    const payload = Object.fromEntries(new FormData(form).entries());
    payload._subject = 'Новое сообщение с сайта-портфолио Матвея';
    payload._replyto = email;
    payload._url = window.location.href;

    submitButton.disabled = true;
    submitButton.setAttribute('aria-busy', 'true');
    setFormMessage('Отправляю сообщение…');

    try {
      const response = await fetch(FORM_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(payload)
      });
      let result;
      try { result = await response.json(); }
      catch { result = {}; }

      const accepted = response.ok && (result.success === true || result.success === 'true');
      if (!accepted) {
        const serviceMessage = typeof result.message === 'string' ? result.message : '';
        if (/activat/i.test(serviceMessage)) {
          throw new Error('Почта ещё не подтверждена в FormSubmit. Откройте письмо от FormSubmit на keery552@gmail.com и нажмите Activate Form.');
        }
        if (/web server|html files/i.test(serviceMessage)) {
          throw new Error('Форма работает только на опубликованном сайте. Откройте GitHub Pages, а не index.html с компьютера.');
        }
        throw new Error(serviceMessage || 'Сервис не подтвердил отправку. Проверьте подключение и попробуйте ещё раз.');
      }
      form.reset();
      setFormMessage('Сообщение успешно отправлено. Спасибо!', 'success');
    } catch (error) {
      console.error('Contact form error:', error);
      setFormMessage(error.message || 'Не удалось отправить сообщение. Напишите напрямую на keery552@gmail.com.', 'error');
    } finally {
      submitButton.disabled = false;
      submitButton.removeAttribute('aria-busy');
    }
  });
}

// Social links can be changed here if personal profile URLs are supplied.
document.querySelectorAll('.footer-social-link[data-social]').forEach((anchor) => {
  const platform = anchor.dataset.social;
  if (SOCIAL_LINKS[platform]) anchor.href = SOCIAL_LINKS[platform];
});
