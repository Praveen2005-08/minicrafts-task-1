/**
 * STAR | script.js
 * Handles: sticky header, mobile nav, dropdown,
 *          scroll reveal, counter animation,
 *          contact form, back-to-top, active nav links
 */

/* ============================================================
   1. STICKY HEADER
   ============================================================ */
const header = document.getElementById('header');

function handleScroll() {
  if (window.scrollY > 40) {
    header.classList.add('scrolled');
  } else {
    header.classList.remove('scrolled');
  }
  handleBackToTop();
  highlightActiveNav();
}

window.addEventListener('scroll', handleScroll, { passive: true });

/* ============================================================
   2. HAMBURGER / MOBILE NAV
   ============================================================ */
const hamburger = document.getElementById('hamburger');
const navList   = document.getElementById('navList');

hamburger.addEventListener('click', () => {
  const isOpen = navList.classList.toggle('open');
  hamburger.classList.toggle('open', isOpen);
  hamburger.setAttribute('aria-expanded', isOpen);
  // Prevent body scroll when menu is open
  document.body.style.overflow = isOpen ? 'hidden' : '';
});

// Close nav when a link is clicked
navList.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    navList.classList.remove('open');
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  });
});

// Close nav on outside click
document.addEventListener('click', e => {
  if (!navList.contains(e.target) && !hamburger.contains(e.target)) {
    navList.classList.remove('open');
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }
});

/* ============================================================
   3. MOBILE DROPDOWN (tap to toggle)
   ============================================================ */
const dropdownParent = document.querySelector('.nav__item--dropdown');
const dropdownToggle = dropdownParent?.querySelector('.nav__link--dropdown');

if (dropdownToggle) {
  dropdownToggle.addEventListener('click', e => {
    // Only intercept on mobile (hamburger visible)
    if (window.innerWidth <= 900) {
      e.preventDefault();
      dropdownParent.classList.toggle('dropdown-open');
    }
  });
}

/* ============================================================
   4. SCROLL REVEAL (IntersectionObserver)
   ============================================================ */
const revealElements = document.querySelectorAll('.reveal-up, .reveal-fade');

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const delay = parseInt(entry.target.dataset.delay || '0', 10);
      setTimeout(() => {
        entry.target.classList.add('visible');
      }, delay);
      revealObserver.unobserve(entry.target);
    }
  });
}, {
  threshold: 0.12,
  rootMargin: '0px 0px -40px 0px'
});

revealElements.forEach(el => revealObserver.observe(el));

/* ============================================================
   5. COUNTER ANIMATION
   ============================================================ */
const counters = document.querySelectorAll('.stats__num[data-target]');
let countersStarted = false;

function animateCounters() {
  counters.forEach(counter => {
    const target = parseInt(counter.dataset.target, 10);
    const duration = 1800;
    const step = Math.ceil(target / (duration / 16));
    let current = 0;

    const update = () => {
      current = Math.min(current + step, target);
      counter.textContent = current;
      if (current < target) requestAnimationFrame(update);
    };
    requestAnimationFrame(update);
  });
}

const statsSection = document.querySelector('.stats');
if (statsSection) {
  const counterObserver = new IntersectionObserver(entries => {
    if (entries[0].isIntersecting && !countersStarted) {
      countersStarted = true;
      animateCounters();
    }
  }, { threshold: 0.3 });
  counterObserver.observe(statsSection);
}

/* ============================================================
   6. CONTACT FORM
   ============================================================ */
const contactForm = document.getElementById('contactForm');
const btnText     = document.getElementById('btnText');
const formSuccess = document.getElementById('formSuccess');

if (contactForm) {
  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    // Basic client-side validation
    const name    = contactForm.name.value.trim();
    const email   = contactForm.email.value.trim();
    const message = contactForm.message.value.trim();
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!name || !email || !message) {
      shakeForm();
      return;
    }
    if (!emailRe.test(email)) {
      contactForm.email.focus();
      contactForm.email.style.borderColor = '#FF5F57';
      setTimeout(() => (contactForm.email.style.borderColor = ''), 2000);
      return;
    }

    // Simulate async send
    btnText.textContent = 'Sending…';
    contactForm.querySelector('button[type="submit"]').disabled = true;

    await new Promise(resolve => setTimeout(resolve, 1200));

    btnText.textContent = 'Send Message';
    contactForm.querySelector('button[type="submit"]').disabled = false;
    contactForm.reset();
    formSuccess.classList.add('show');
    setTimeout(() => formSuccess.classList.remove('show'), 5000);
  });
}

function shakeForm() {
  const form = document.getElementById('contactForm');
  form.style.animation = 'shake 0.4s ease';
  setTimeout(() => (form.style.animation = ''), 400);
}

// Inject shake keyframes dynamically
const shakeStyle = document.createElement('style');
shakeStyle.textContent = `
  @keyframes shake {
    0%,100% { transform: translateX(0); }
    20%      { transform: translateX(-8px); }
    40%      { transform: translateX(8px); }
    60%      { transform: translateX(-5px); }
    80%      { transform: translateX(5px); }
  }
`;
document.head.appendChild(shakeStyle);

/* ============================================================
   7. BACK TO TOP
   ============================================================ */
const backToTopBtn = document.getElementById('backToTop');

function handleBackToTop() {
  if (window.scrollY > 400) {
    backToTopBtn.classList.add('show');
  } else {
    backToTopBtn.classList.remove('show');
  }
}

backToTopBtn?.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

/* ============================================================
   8. ACTIVE NAV LINK ON SCROLL
   ============================================================ */
const sections  = document.querySelectorAll('section[id]');
const navLinks  = document.querySelectorAll('.nav__link');

function highlightActiveNav() {
  let current = '';
  sections.forEach(section => {
    const sectionTop = section.offsetTop - 100;
    if (window.scrollY >= sectionTop) {
      current = section.getAttribute('id');
    }
  });

  navLinks.forEach(link => {
    link.classList.remove('active');
    if (link.getAttribute('href') === `#${current}`) {
      link.classList.add('active');
    }
  });
}

/* ============================================================
   9. SMOOTH ANCHOR SCROLLING (offset for sticky header)
   ============================================================ */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      e.preventDefault();
      const offset = 80;
      window.scrollTo({
        top: target.offsetTop - offset,
        behavior: 'smooth'
      });
    }
  });
});

/* ============================================================
   10. INIT
   ============================================================ */
document.addEventListener('DOMContentLoaded', () => {
  handleScroll(); // set initial state
  // Trigger hero reveals immediately
  document.querySelectorAll('.hero .reveal-up, .hero .reveal-fade').forEach((el, i) => {
    setTimeout(() => el.classList.add('visible'), 100 + i * 120);
  });
});
