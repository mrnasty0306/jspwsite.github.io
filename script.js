// ===== Nav scroll state =====
const nav = document.getElementById('nav');
const onScroll = () => {
  if (window.scrollY > 20) nav.classList.add('scrolled');
  else nav.classList.remove('scrolled');
};
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

// ===== Mobile nav toggle =====
const navToggle = document.getElementById('navToggle');
const navLinks = document.querySelector('.nav-links');
navToggle?.addEventListener('click', () => {
  navToggle.classList.toggle('open');
  navLinks.classList.toggle('open');
});
navLinks?.querySelectorAll('a').forEach(a => {
  a.addEventListener('click', () => {
    navToggle.classList.remove('open');
    navLinks.classList.remove('open');
  });
});

// ===== Reveal on scroll =====
const revealIO = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('in');
      revealIO.unobserve(entry.target);
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

document.querySelectorAll('.reveal').forEach(el => revealIO.observe(el));

// ===== Wash-wipe scroll transition =====
const washIO = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('washed');
      washIO.unobserve(entry.target);
    }
  });
}, { threshold: 0.18, rootMargin: '0px 0px -60px 0px' });

document.querySelectorAll('section.wash').forEach(el => washIO.observe(el));

// ===== Service cards: click to expand =====
document.querySelectorAll('[data-service]').forEach(card => {
  card.addEventListener('click', (e) => {
    // Don't toggle if the user clicked a link inside
    if (e.target.closest('a')) return;
    card.classList.toggle('open');
  });
  card.setAttribute('role', 'button');
  card.setAttribute('tabindex', '0');
  card.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      card.classList.toggle('open');
    }
  });
});

// ===== Animated stat counters =====
const animateCount = (el) => {
  const target = parseInt(el.dataset.count, 10);
  const duration = 1600;
  const start = performance.now();
  const tick = (now) => {
    const p = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - p, 3);
    el.textContent = Math.round(target * eased).toString();
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
};

const statIO = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      animateCount(entry.target);
      statIO.unobserve(entry.target);
    }
  });
}, { threshold: 0.5 });

document.querySelectorAll('.stat-num').forEach(el => statIO.observe(el));

// ===== Contact form (client-side stub) =====
const form = document.getElementById('contactForm');
const formNote = document.getElementById('formNote');
form?.addEventListener('submit', (e) => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(form).entries());
  const subject = encodeURIComponent(`Quote Request — ${data.service || 'General'}`);
  const body = encodeURIComponent(
    `Name: ${data.name}\nPhone: ${data.phone}\nEmail: ${data.email}\nService: ${data.service}\n\n${data.message || ''}`
  );
  window.location.href = `mailto:jerseyshorepressurewashing@gmail.com?subject=${subject}&body=${body}`;
  formNote.textContent = 'Opening your email app… If nothing happens, call us at 732-804-4904.';
});

// ===== Footer year =====
document.getElementById('year').textContent = new Date().getFullYear();

// ===== Founder image fallback (CSP-safe, replaces inline onerror) =====
const founderImg = document.getElementById('founderImg');
founderImg?.addEventListener('error', () => founderImg.classList.add('is-broken'));
// In case the image is already failed by the time JS runs:
if (founderImg && founderImg.complete && founderImg.naturalWidth === 0) {
  founderImg.classList.add('is-broken');
}

// ===== Before / After drag-to-reveal =====
document.querySelectorAll('[data-ba]').forEach(ba => {
  let active = false;

  const setPos = (clientX) => {
    const rect = ba.getBoundingClientRect();
    const x = Math.max(0, Math.min(clientX - rect.left, rect.width));
    const pct = (x / rect.width) * 100;
    ba.style.setProperty('--pos', `${pct}%`);
  };

  const start = (e) => {
    active = true;
    ba.classList.add('dragging');
    const x = e.touches ? e.touches[0].clientX : e.clientX;
    setPos(x);
    e.preventDefault();
  };
  const move = (e) => {
    if (!active) return;
    const x = e.touches ? e.touches[0].clientX : e.clientX;
    setPos(x);
    if (e.cancelable) e.preventDefault();
  };
  const end = () => {
    active = false;
    ba.classList.remove('dragging');
  };

  ba.addEventListener('mousedown', start);
  ba.addEventListener('touchstart', start, { passive: false });
  window.addEventListener('mousemove', move);
  window.addEventListener('touchmove', move, { passive: false });
  window.addEventListener('mouseup', end);
  window.addEventListener('touchend', end);

  // Click anywhere on the image to jump the slider there
  ba.addEventListener('click', (e) => {
    const x = e.clientX;
    setPos(x);
  });

  // Subtle initial animation: sweep from 50 → 60 → 50 to hint at draggability
  let p = 50, dir = 1, ticks = 0;
  const hint = () => {
    if (ticks > 60) return;
    p += dir * 0.3;
    if (p > 58) dir = -1;
    if (p < 45) dir = 1;
    ba.style.setProperty('--pos', `${p}%`);
    ticks++;
    requestAnimationFrame(hint);
  };
  const hintIO = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        requestAnimationFrame(hint);
        hintIO.unobserve(ba);
      }
    });
  }, { threshold: 0.5 });
  hintIO.observe(ba);
});

// ===== Parallax-ish hero glow on mouse =====
const hero = document.querySelector('.hero');
hero?.addEventListener('mousemove', (e) => {
  const r = hero.getBoundingClientRect();
  const x = ((e.clientX - r.left) / r.width - 0.5) * 20;
  const y = ((e.clientY - r.top) / r.height - 0.5) * 20;
  hero.style.setProperty('--mx', `${x}px`);
  hero.style.setProperty('--my', `${y}px`);
  const waves = hero.querySelectorAll('.wave');
  waves.forEach((w, i) => {
    w.style.transform = `translate(${x * (i + 1) * 0.6}px, ${y * (i + 1) * 0.6}px)`;
  });
});
