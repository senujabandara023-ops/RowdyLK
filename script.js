/* ============================================================
   Alex Morgan — Developer Portfolio
   Vanilla JS interactions: nav, particles, typing, counters,
   scroll reveal, filtering, form validation, back-to-top
   ============================================================ */

'use strict';

/* ---------- 1. Navbar: sticky state + mobile menu ---------- */
const navbar   = document.getElementById('navbar');
const hamburger = document.getElementById('hamburger');
const navMenu  = document.getElementById('nav-menu');
const navLinks = document.querySelectorAll('.nav-link');

function onScrollNav() {
  navbar.classList.toggle('scrolled', window.scrollY > 40);
}
window.addEventListener('scroll', onScrollNav, { passive: true });
onScrollNav();

hamburger.addEventListener('click', () => {
  const isOpen = navMenu.classList.toggle('open');
  hamburger.classList.toggle('active', isOpen);
  hamburger.setAttribute('aria-expanded', isOpen);
  document.body.style.overflow = isOpen ? 'hidden' : '';
});

// Close the mobile menu when a link is clicked
navLinks.forEach(link => link.addEventListener('click', () => {
  navMenu.classList.remove('open');
  hamburger.classList.remove('active');
  hamburger.setAttribute('aria-expanded', 'false');
  document.body.style.overflow = '';
}));

// Highlight the active nav link based on the visible section
const sections = document.querySelectorAll('section[id]');
const spyObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      navLinks.forEach(l => l.classList.remove('active'));
      const active = document.querySelector(`.nav-link[href="#${entry.target.id}"]`);
      if (active) active.classList.add('active');
    }
  });
}, { rootMargin: '-40% 0px -55% 0px' });
sections.forEach(s => spyObserver.observe(s));

/* ---------- 2. Hero typing animation ---------- */
const typingEl = document.getElementById('typing-text');
const roles = [
  'Creative Web Developer',
  'Software Engineer',
  'Full-Stack Developer',
  'UI/UX Enthusiast',
  'Problem Solver'
];
let roleIndex = 0, charIndex = 0, isDeleting = false;

function type() {
  const word = roles[roleIndex];
  typingEl.textContent = isDeleting
    ? word.slice(0, charIndex--)
    : word.slice(0, charIndex++);

  let speed = isDeleting ? 45 : 90;
  if (!isDeleting && charIndex === word.length + 1) { speed = 1800; isDeleting = true; }
  else if (isDeleting && charIndex < 0) { isDeleting = false; roleIndex = (roleIndex + 1) % roles.length; speed = 400; }
  setTimeout(type, speed);
}
type();

/* ---------- 3. Particle background ---------- */
const canvas = document.getElementById('particles-canvas');
const ctx = canvas.getContext('2d');
let particles = [];

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

const PARTICLE_COUNT = Math.min(70, Math.floor(window.innerWidth / 20));

function createParticles() {
  particles = Array.from({ length: PARTICLE_COUNT }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    radius: Math.random() * 1.8 + 0.4,
    vx: (Math.random() - 0.5) * 0.35,
    vy: (Math.random() - 0.5) * 0.35,
    hue: Math.random() > 0.5 ? '34, 211, 238' : '168, 85, 247',
    alpha: Math.random() * 0.5 + 0.15
  }));
}
createParticles();

function drawParticles() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Draw connecting lines between nearby particles
  for (let i = 0; i < particles.length; i++) {
    for (let j = i + 1; j < particles.length; j++) {
      const dx = particles[i].x - particles[j].x;
      const dy = particles[i].y - particles[j].y;
      const dist = Math.hypot(dx, dy);
      if (dist < 120) {
        ctx.strokeStyle = `rgba(34, 211, 238, ${(1 - dist / 120) * 0.12})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(particles[i].x, particles[i].y);
        ctx.lineTo(particles[j].x, particles[j].y);
        ctx.stroke();
      }
    }
  }

  particles.forEach(p => {
    p.x += p.vx; p.y += p.vy;
    if (p.x < 0 || p.x > canvas.width)  p.vx *= -1;
    if (p.y < 0 || p.y > canvas.height) p.vy *= -1;

    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(${p.hue}, ${p.alpha})`;
    ctx.fill();
  });

  requestAnimationFrame(drawParticles);
}
drawParticles();

/* ---------- 4. Scroll reveal animations ---------- */
const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

/* ---------- 5. Animated counters ---------- */
const statObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const numEl = entry.target;
    const target = +numEl.dataset.target;
    const duration = 1800;
    const start = performance.now();

    function tick(now) {
      const progress = Math.min((now - start) / duration, 1);
      // ease-out cubic for a satisfying count-up
      numEl.textContent = Math.round(target * (1 - Math.pow(1 - progress, 3)));
      if (progress < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
    statObserver.unobserve(numEl);
  });
}, { threshold: 0.6 });
document.querySelectorAll('.stat-num').forEach(el => statObserver.observe(el));

/* ---------- 6. Animated skill bars ---------- */
const skillObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    entry.target.style.width = entry.target.dataset.width + '%';
    skillObserver.unobserve(entry.target);
  });
}, { threshold: 0.5 });
document.querySelectorAll('.progress-bar').forEach(el => skillObserver.observe(el));

/* ---------- 7. Projects data + filtering ---------- */
const projects = [
  {
    name: 'Nova Analytics Dashboard',
    desc: 'Real-time SaaS analytics platform with custom charts, team roles, and automated reporting.',
    tech: ['React', 'Node.js', 'PostgreSQL'],
    cat: 'fullstack', thumb: 'thumb-1', icon: 'fa-chart-line'
  },
  {
    name: 'Lumina E-Commerce',
    desc: 'Headless storefront with cart, checkout, Stripe payments and a 98+ Lighthouse score.',
    tech: ['Next.js', 'Stripe', 'Tailwind'],
    cat: 'fullstack', thumb: 'thumb-2', icon: 'fa-cart-shopping'
  },
  {
    name: 'Aurora Landing Page',
    desc: 'Award-style product landing page with scroll-driven animations and 3D product showcase.',
    tech: ['HTML', 'CSS3', 'GSAP'],
    cat: 'web', thumb: 'thumb-3', icon: 'fa-wand-magic-sparkles'
  },
  {
    name: 'TaskFlow Kanban',
    desc: 'Drag-and-drop project management app with offline support and real-time collaboration.',
    tech: ['React', 'Firebase'],
    cat: 'frontend', thumb: 'thumb-4', icon: 'fa-list-check'
  },
  {
    name: 'MediTrack Portal',
    desc: 'Patient management system with appointment scheduling, reminders, and secure records.',
    tech: ['Vue', 'Laravel', 'MySQL'],
    cat: 'fullstack', thumb: 'thumb-5', icon: 'fa-heart-pulse'
  },
  {
    name: 'Folio Design System',
    desc: 'Component library and design system with documented tokens, 40+ accessible components.',
    tech: ['Figma', 'Storybook', 'CSS'],
    cat: 'web', thumb: 'thumb-6', icon: 'fa-palette'
  }
];

const projectsGrid = document.getElementById('projects-grid');
const filterBtns = document.querySelectorAll('.filter-btn');

function renderProjects(filter = 'all') {
  projectsGrid.innerHTML = '';
  projects
    .filter(p => filter === 'all' || p.cat === filter)
    .forEach((p, i) => {
      const card = document.createElement('article');
      card.className = 'project-card';
      card.style.animationDelay = `${i * 0.08}s`;
      card.innerHTML = `
        <div class="project-thumb ${p.thumb}"><i class="fa-solid ${p.icon}"></i></div>
        <div class="project-body">
          <span class="project-cat">${p.cat === 'fullstack' ? 'Full Stack' : p.cat === 'frontend' ? 'Frontend' : 'Web Design'}</span>
          <h3>${p.name}</h3>
          <p>${p.desc}</p>
          <div class="project-tech">${p.tech.map(t => `<span>${t}</span>`).join('')}</div>
          <div class="project-links">
            <a href="#" class="demo-link" aria-label="Live demo of ${p.name}"><i class="fa-solid fa-arrow-up-right-from-square"></i> Live Demo</a>
            <a href="#" class="code-link" aria-label="Source code of ${p.name}"><i class="fa-brands fa-github"></i> Source</a>
          </div>
        </div>`;
      projectsGrid.appendChild(card);
    });
}
renderProjects();

filterBtns.forEach(btn => btn.addEventListener('click', () => {
  filterBtns.forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderProjects(btn.dataset.filter);
}));

/* ---------- 8. Contact form validation ---------- */
const form = document.getElementById('contact-form');
const formStatus = document.getElementById('form-status');
const submitBtn = document.getElementById('submit-btn');
const btnText = submitBtn.querySelector('.btn-text');
const btnLoading = submitBtn.querySelector('.btn-loading');

const validators = {
  name:    v => v.trim().length >= 2  || 'Please enter your name (min 2 characters).',
  email:   v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || 'Please enter a valid email address.',
  subject: v => v.trim().length >= 4  || 'Subject must be at least 4 characters.',
  message: v => v.trim().length >= 10 || 'Message must be at least 10 characters.'
};

function validateField(field) {
  const group = field.closest('.form-group');
  const errorEl = group.querySelector('.error-msg');
  const result = validators[field.name](field.value);
  if (result === true) {
    group.classList.remove('invalid');
    errorEl.textContent = '';
    return true;
  }
  group.classList.add('invalid');
  errorEl.textContent = result;
  return false;
}

// Live validation: clear errors as the user types
form.querySelectorAll('input, textarea').forEach(field => {
  field.addEventListener('input', () => validateField(field));
});

form.addEventListener('submit', e => {
  e.preventDefault();
  formStatus.className = 'form-status';

  const fields = [...form.querySelectorAll('input, textarea')];
  const allValid = fields.map(validateField).every(Boolean);
  if (!allValid) {
    formStatus.textContent = 'Please fix the highlighted fields and try again.';
    formStatus.classList.add('error');
    return;
  }

  // Simulate async send — swap the endpoint below for your backend / email service
  // e.g. fetch('https://formspree.io/f/YOUR_ID', { method: 'POST', body: new FormData(form) })
  submitBtn.disabled = true;
  btnText.hidden = true;
  btnLoading.hidden = false;

  setTimeout(() => {
    submitBtn.disabled = false;
    btnText.hidden = false;
    btnLoading.hidden = true;
    form.reset();
    form.querySelectorAll('.form-group').forEach(g => g.classList.remove('invalid'));
    formStatus.textContent = '✓ Message sent successfully! I will get back to you within 24 hours.';
    formStatus.classList.add('success');
    setTimeout(() => { formStatus.className = 'form-status'; }, 6000);
  }, 1500);
});

/* ---------- 9. Back-to-top button ---------- */
const backToTop = document.getElementById('back-to-top');
window.addEventListener('scroll', () => {
  backToTop.classList.toggle('show', window.scrollY > 500);
}, { passive: true });
backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

/* ---------- 10. CV download (client-side placeholder PDF) ---------- */
document.querySelectorAll('a[href="#"]').forEach(a => {
  a.addEventListener('click', e => e.preventDefault());
});
const cvBtn = document.getElementById('download-cv');
cvBtn.addEventListener('click', () => {
  const cvContent = [
    'ALEX MORGAN — Creative Web Developer & Software Engineer',
    '='.repeat(60),
    '',
    'Email: alex.morgan@dev.com | Phone: +1 (555) 123-4567',
    'Location: San Francisco, California',
    '',
    'EXPERIENCE',
    '- Senior Full-Stack Developer, TechNova Solutions (2023–Present)',
    '- Frontend Developer, PixelCraft Studio (2021–2023)',
    '- Software Engineer Intern, CloudBase Inc. (2020–2021)',
    '',
    'EDUCATION',
    '- B.Sc. Computer Science, State University (2016–2020)',
    '- AWS Certified Developer (2022)',
    '',
    'SKILLS',
    'HTML5, CSS3, JavaScript, React.js, Node.js, PHP, Python, MySQL, Git'
  ].join('\n');
  const blob = new Blob([cvContent], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'Alex_Morgan_CV.txt';
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
});
