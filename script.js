// Site navigation and presentation scripts.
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

// The contact form is submitted by the browser using native HTML POST.
// Do not intercept submit here or call FormSubmit's AJAX endpoint.
const formStatus = document.querySelector('#form-status');
const params = new URLSearchParams(window.location.search);
if (params.get('sent') === '1' && formStatus) {
  formStatus.textContent = 'Сообщение успешно отправлено. Спасибо!';
  formStatus.className = 'form-status success';
}

// Social links can be changed here if personal profile URLs are supplied.
document.querySelectorAll('.footer-social-link[data-social]').forEach((anchor) => {
  const platform = anchor.dataset.social;
  if (SOCIAL_LINKS[platform]) anchor.href = SOCIAL_LINKS[platform];
});
