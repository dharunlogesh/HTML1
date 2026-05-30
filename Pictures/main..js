/* ============================================================
   main.js — Progressive enhancement for the portfolio site
============================================================ */

'use strict';

// ---- NAV TOGGLE (mobile) --------------------------------
(function initNavToggle() {
  const toggle = document.querySelector('.nav-toggle');
  const nav    = document.getElementById('primary-nav');
  if (!toggle || !nav) return;

  toggle.addEventListener('click', () => {
    const expanded = toggle.getAttribute('aria-expanded') === 'true';
    toggle.setAttribute('aria-expanded', String(!expanded));
    toggle.setAttribute('aria-label', expanded ? 'Open navigation menu' : 'Close navigation menu');
    nav.classList.toggle('open', !expanded);
  });

  // Close on Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('open')) {
      nav.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Open navigation menu');
      toggle.focus();
    }
  });

  // Close when a nav link is clicked (mobile UX)
  nav.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      nav.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    });
  });
})();


// ---- CONTACT FORM VALIDATION ----------------------------
(function initContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;

  const statusEl = document.getElementById('form-status');

  // Validation rules
  const validators = {
    name: {
      el: () => form.querySelector('#name'),
      errorEl: () => document.getElementById('name-error'),
      validate(val) {
        if (!val.trim()) return 'Full name is required.';
        if (val.trim().length < 2) return 'Please enter your full name.';
        return '';
      }
    },
    email: {
      el: () => form.querySelector('#email'),
      errorEl: () => document.getElementById('email-error'),
      validate(val) {
        if (!val.trim()) return 'Email address is required.';
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) return 'Please enter a valid email address.';
        return '';
      }
    },
    'project-type': {
      el: () => form.querySelector('#project-type'),
      errorEl: () => document.getElementById('project-type-error'),
      validate(val) {
        if (!val) return 'Please select a project type.';
        return '';
      }
    },
    message: {
      el: () => form.querySelector('#message'),
      errorEl: () => document.getElementById('message-error'),
      validate(val) {
        if (!val.trim()) return 'A message is required.';
        if (val.trim().length < 20) return 'Please write at least 20 characters.';
        return '';
      }
    },
    consent: {
      el: () => form.querySelector('#consent'),
      errorEl: () => document.getElementById('consent-error'),
      validate(_, el) {
        if (!el.checked) return 'You must agree to the privacy policy to continue.';
        return '';
      }
    }
  };

  // Show error for a field
  function showError(fieldName, message) {
    const rule = validators[fieldName];
    const input = rule.el();
    const errEl = rule.errorEl();
    if (!input || !errEl) return;

    errEl.textContent = message;
    input.classList.toggle('is-error', !!message);
    input.setAttribute('aria-invalid', message ? 'true' : 'false');
  }

  // Validate single field on blur
  Object.keys(validators).forEach(name => {
    const rule = validators[name];
    const el = rule.el();
    if (!el) return;

    const event = el.type === 'checkbox' ? 'change' : 'blur';
    el.addEventListener(event, () => {
      const error = rule.validate(el.value, el);
      showError(name, error);
    });
  });

  // Full form validation
  function validateAll() {
    let firstError = null;
    let valid = true;

    Object.keys(validators).forEach(name => {
      const rule = validators[name];
      const el = rule.el();
      if (!el) return;

      const error = rule.validate(el.value, el);
      showError(name, error);

      if (error && !firstError) {
        firstError = el;
        valid = false;
      }
    });

    if (firstError) firstError.focus();
    return valid;
  }

  // Submit handler
  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    if (!validateAll()) {
      setStatus('error', 'Please fix the errors above before submitting.');
      return;
    }

    // Simulate async submit (replace with real fetch in production)
    const submitBtn = form.querySelector('[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending…';

    await new Promise(r => setTimeout(r, 1500));

    setStatus('success', '✓ Message sent! I'll get back to you within 24 hours.');
    form.reset();

    // Clear all error states
    Object.keys(validators).forEach(name => showError(name, ''));

    submitBtn.disabled = false;
    submitBtn.innerHTML = 'Send Message <span class="btn-arrow" aria-hidden="true">→</span>';

    // Move focus to the status message for screen readers
    statusEl.focus?.();
  });

  function setStatus(type, message) {
    if (!statusEl) return;
    statusEl.className = `form-status ${type}`;
    statusEl.textContent = message;
    statusEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
})();


// ---- WORK PAGE FILTERS ----------------------------------
(function initFilters() {
  const filterGroup = document.querySelector('.filter-group');
  if (!filterGroup) return;

  const buttons = filterGroup.querySelectorAll('.filter-btn');
  const items   = document.querySelectorAll('.case-item');

  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      // Update button states
      buttons.forEach(b => {
        b.classList.remove('active');
        b.setAttribute('aria-pressed', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-pressed', 'true');

      const filter = btn.dataset.filter;

      // Show/hide items
      items.forEach(item => {
        const match = filter === 'all' || item.dataset.category === filter;
        item.classList.toggle('hidden', !match);
        item.setAttribute('aria-hidden', String(!match));
      });
    });
  });
})();


// ---- HEADER SCROLL SHADOW --------------------------------
(function initHeaderScroll() {
  const header = document.querySelector('.site-header');
  if (!header) return;

  const io = new IntersectionObserver(
    ([entry]) => {
      header.style.boxShadow = entry.isIntersecting
        ? 'none'
        : '0 1px 20px rgba(14,14,14,0.08)';
    },
    { rootMargin: '-1px 0px 0px 0px', threshold: 1 }
  );

  // Observe a sentinel just below the header
  const sentinel = document.createElement('div');
  sentinel.style.cssText = 'position:absolute;top:1px;left:0;width:1px;height:1px;';
  document.body.prepend(sentinel);
  io.observe(sentinel);
})();


// ---- SMOOTH FOCUS AFTER SKIP LINK -----------------------
(function initSkipLink() {
  const skip = document.querySelector('.skip-link');
  const main = document.getElementById('main-content');
  if (!skip || !main) return;

  skip.addEventListener('click', (e) => {
    e.preventDefault();
    main.focus();
    main.scrollIntoView({ behavior: 'smooth' });
  });
})();