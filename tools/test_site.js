// Smoke-test the portfolio interactions without sending a real email.
const fs = require('fs');
const vm = require('vm');

class Element {
  constructor() {
    this.value = '';
    this.textContent = '';
    this.className = '';
    this.attributes = {};
    this.listeners = {};
    this.dataset = {};
    this.disabled = false;
    this.classList = {
      toggle: (name, state) => { this.className = state ? name : ''; },
      remove: (name) => { this.className = this.className.split(' ').filter(x => x !== name).join(' '); },
      add: (name) => { if (!this.className.includes(name)) this.className = `${this.className} ${name}`.trim(); }
    };
  }
  addEventListener(name, callback) { this.listeners[name] = callback; }
  getAttribute(name) { return this.attributes[name] ?? null; }
  setAttribute(name, value) { this.attributes[name] = value; }
  removeAttribute(name) { delete this.attributes[name]; }
  focus() { this.focused = true; }
  querySelector() { return this.button || null; }
  reset() {}
}
const menu = new Element(); menu.attributes['aria-expanded'] = 'false';
const nav = new Element();
const navLinks = ['home','about','projects','contacts'].map(id => {
  const el = new Element(); el.attributes.href = `#${id}`; return el;
});
const sections = ['home','about','projects','contacts'].map(id => ({id}));
const year = new Element();
const form = new Element();
const status = new Element();
const name = new Element();
const email = new Element();
const message = new Element();
const button = new Element();
const honey = new Element();
honey.value = '';
form.button = button;
form.querySelector = (sel) => sel === 'button[type="submit"]' ? button : sel === '[name="_honey"]' ? honey : null;
const socials = [new Element(), new Element()];
socials[0].dataset = {social:'vk'};
socials[1].dataset = {social:'max'};
const map = {
  '.menu-toggle': menu, '.primary-nav': nav, '#year': year,
  '#contact-form': form, '#form-status': status, '#email': email,
  '#name': name, '#message': message
};
const document = {
  documentElement: new Element(),
  querySelector: (selector) => map[selector] || null,
  querySelectorAll: (selector) => selector === '.nav-link' ? navLinks : selector === 'main section[id]' ? sections : selector === '.footer-social-link[data-social]' ? socials : []
};
const window = { location: { href: 'https://example.github.io/portfolio/' }, matchMedia: () => ({matches:false}) };
class IntersectionObserver { constructor(callback) { this.callback = callback; } observe() {} unobserve() {} }
const pendingFetch = [];
const fetch = (url, opts) => {
  pendingFetch.push({url, opts});
  return Promise.resolve({ok:true, json:async()=>({success:'true', message:'OK'})});
};
const context = { document, window, IntersectionObserver, Date, encodeURIComponent, String, fetch, FormData: class { constructor() { return new Map([['name',name.value],['email',email.value],['message',message.value],['_subject','test'],['_template','table'],['_honey','']]); } }, console, URL };
vm.runInNewContext(fs.readFileSync(__dirname + '/../script.js','utf8'), context);

(async () => {
  name.value = 'Матвей';
  email.value = 'invalid-email';
  message.value = 'Тестовое сообщение';
  await form.listeners.submit({ preventDefault() {} });
  const invalid = status.textContent.includes('email') && status.className.includes('error');

  email.value = 'visitor@example.com';
  await form.listeners.submit({ preventDefault() {} });
  const valid = status.textContent.includes('отправлено') && status.className.includes('success');
  const endpoint = pendingFetch.length === 1 && pendingFetch[0].url === 'https://formsubmit.co/ajax/keery552@gmail.com';

  menu.listeners.click();
  const menuWorks = menu.attributes['aria-expanded'] === 'true' && nav.className.includes('is-open');
  const socialsWork = socials[0].href === 'https://vk.com/' && socials[1].href === 'https://max.ru/';
  console.log({invalidEmailRejected:invalid, validSubmissionSentToFormBackend:valid && endpoint, endpoint, mobileMenuOpens:menuWorks, socialLinksConfigured:socialsWork});
  if (!invalid || !valid || !endpoint || !menuWorks || !socialsWork) process.exit(1);
})();
