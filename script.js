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

// Contact form: send with FormSubmit AJAX so the page never navigates away.
// A real success message is shown only after FormSubmit confirms acceptance.
const form = document.querySelector('#contact-form');
const status = document.querySelector('#form-status');
const nameField = document.querySelector('#name');
const emailField = document.querySelector('#email');
const messageField = document.querySelector('#message');
const submitButton = form?.querySelector('button[type="submit"]');
function setFormMessage(message, state = '') {
  if (!status) return;
  status.textContent = message;
  status.className = `form-status ${state}`.trim();
}

const wait = (ms) => new Promise((resolve) => window.setTimeout(resolve, ms));

if (form && status && nameField && emailField && messageField && submitButton) {
  form.addEventListener('submit', async (event) => {
    event.preventDefault(); // prevents FormSubmit's hosted page / full-page navigation

    // Use built-in browser validation, then keep the extra length checks here.
    if (!form.reportValidity()) return;

    const name = nameField.value.trim();
    const email = emailField.value.trim();
    const message = messageField.value.trim();
    const honey = form.querySelector('[name="_honey"]');

    if (honey && honey.value) return;
    if (name.length < 2) {
      setFormMessage('Введите имя не короче двух символов.', 'error');
      nameField.focus();
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setFormMessage('Проверьте email: укажите адрес в формате name@example.com.', 'error');
      emailField.focus();
      return;
    }
    if (message.length < 5) {
      setFormMessage('Добавьте сообщение (не менее пяти символов).', 'error');
      messageField.focus();
      return;
    }

    const payload = {
      name,
      email,
      message,
      _subject: 'Новое сообщение с сайта-портфолио Матвея',
      _template: 'table'
    };
    // Include the honeypot only if it exists. An empty value is harmless.
    if (honey) payload._honey = honey.value;

    const originalButtonText = submitButton.innerHTML;
    submitButton.disabled = true;
    submitButton.setAttribute('aria-busy', 'true');
    submitButton.textContent = 'Отправляем…';
    setFormMessage('Отправляем сообщение…');

    const startedAt = Date.now();
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 15000);

    try {
      const response = await fetch(FORM_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(payload),
        signal: controller.signal
      });

      const responseText = await response.text();
      let result = {};
      try { result = responseText ? JSON.parse(responseText) : {}; }
      catch { /* handled below with a readable service error */ }

      // Keep the loading indication visible briefly so a quick response does not flash.
      await wait(Math.max(0, 1300 - (Date.now() - startedAt)));

      const accepted = response.ok && (
        result.success === true || result.success === 'true' || result.success === 1
      );
      if (!accepted) {
        const detail = typeof result.message === 'string' ? result.message :
          typeof result.error === 'string' ? result.error : '';
        throw new Error(detail || `FormSubmit не подтвердил отправку (HTTP ${response.status}).`);
      }

      form.reset();
      setFormMessage('Сообщение отправлено. Спасибо!', 'success');
    } catch (error) {
      await wait(Math.max(0, 1300 - (Date.now() - startedAt)));
      console.error('Contact form error:', error);
      if (error.name === 'AbortError') {
        setFormMessage('FormSubmit не ответил за 15 секунд. Письмо могло не отправиться. Проверьте почту перед повторной отправкой.', 'error');
      } else if (error instanceof TypeError) {
        setFormMessage('Не удалось связаться с FormSubmit. Возможно, соединение блокирует VPN. Попробуйте без VPN. Письмо могло не отправиться.', 'error');
      } else {
        setFormMessage(`${error.message} Попробуйте позже или напишите напрямую на keery552@gmail.com.`, 'error');
      }
    } finally {
      window.clearTimeout(timeoutId);
      submitButton.disabled = false;
      submitButton.removeAttribute('aria-busy');
      submitButton.innerHTML = originalButtonText;
    }
  });
}

// Social links can be changed here if personal profile URLs are supplied.
document.querySelectorAll('.footer-social-link[data-social]').forEach((anchor) => {
  const platform = anchor.dataset.social;
  if (SOCIAL_LINKS[platform]) anchor.href = SOCIAL_LINKS[platform];
});
