/* ═══════════════════════════════════════════
   ABISHEK PRAJAPATI — Interactive Portfolio JS
   ═══════════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', () => {
  // ── Kinetic Per-Character & Per-Word Text Setup ──
  document.querySelectorAll('.kinetic-chars').forEach((line, lineIdx) => {
    const text = line.dataset.text || line.textContent;
    line.textContent = '';
    [...text].forEach((ch, charIdx) => {
      const span = document.createElement('span');
      span.className = 'kinetic-char';
      span.textContent = ch === ' ' ? '\u00A0' : ch;
      span.style.setProperty('--char-delay', `${lineIdx * 160 + charIdx * 38}ms`);
      line.appendChild(span);
    });
  });

  document.querySelectorAll('.kinetic-words').forEach((para) => {
    const words = para.textContent.trim().split(/\s+/);
    para.textContent = '';
    words.forEach((word, idx) => {
      const span = document.createElement('span');
      span.className = 'kinetic-word';
      span.textContent = word;
      span.style.setProperty('--word-delay', `${280 + idx * 24}ms`);
      para.appendChild(span);
      if (idx < words.length - 1) para.appendChild(document.createTextNode(' '));
    });
  });

  // ── Rotating Role Headline ────────────────
  const rotator = document.getElementById('roleRotator');
  if (rotator) {
    const roles = Array.from(rotator.querySelectorAll('span'));
    let activeIdx = 0;
    window.setInterval(() => {
      const prev = roles[activeIdx];
      activeIdx = (activeIdx + 1) % roles.length;
      const next = roles[activeIdx];

      prev.classList.remove('is-active');
      prev.classList.add('is-exit');
      next.classList.remove('is-exit');
      next.classList.add('is-active');

      window.setTimeout(() => prev.classList.remove('is-exit'), 650);
    }, 2600);
  }

  // ── Preloader Curtain & Intro Reveal ──────
  const preloader = document.getElementById('preloader');
  window.setTimeout(() => {
    if (preloader) preloader.classList.add('is-done');
    document.body.classList.add('is-loaded');
  }, 850);

  // ── Custom Mouse Cursor + Magnetic Elements ──
  const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const cursorDot  = document.getElementById('cursorDot');
  const cursorRing = document.getElementById('cursorRing');
  const cursorLabel = document.getElementById('cursorLabel');
  const heroGlow   = document.getElementById('heroGlow');

  if (isFinePointer && cursorDot && cursorRing) {
    document.body.classList.add('has-custom-cursor');

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let ringX  = mouseX;
    let ringY  = mouseY;

    window.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;

      cursorDot.style.left = `${mouseX}px`;
      cursorDot.style.top  = `${mouseY}px`;

      // Subtle hero ambient glow & 3D stage card parallax
      if (window.scrollY < window.innerHeight) {
        const normX = mouseX / window.innerWidth - 0.5;
        const normY = mouseY / window.innerHeight - 0.5;
        if (heroGlow) {
          heroGlow.style.transform = `translate(calc(-50% + ${normX * 60}px), calc(-50% + ${normY * 60}px))`;
        }
        document.querySelectorAll('.hero__float-card[data-depth]').forEach((card) => {
          const depth = parseFloat(card.dataset.depth || '0.05') * 280;
          card.style.marginLeft = `${normX * depth}px`;
          card.style.marginTop  = `${normY * depth}px`;
        });
      }
    }, { passive: true });

    // Smooth lerp trailing animation for outer ring
    const renderCursor = () => {
      ringX += (mouseX - ringX) * 0.16;
      ringY += (mouseY - ringY) * 0.16;
      cursorRing.style.left = `${ringX}px`;
      cursorRing.style.top  = `${ringY}px`;
      requestAnimationFrame(renderCursor);
    };
    requestAnimationFrame(renderCursor);

    // Cursor states on interactive targets
    document.querySelectorAll('[data-cursor]').forEach((el) => {
      el.addEventListener('mouseenter', () => {
        const mode = el.dataset.cursor;
        if (mode === 'view') {
          cursorRing.classList.add('is-view');
          cursorDot.classList.add('is-hidden');
          if (cursorLabel) cursorLabel.textContent = 'VIEW';
        } else {
          cursorRing.classList.add('is-pointer');
        }
      });
      el.addEventListener('mouseleave', () => {
        cursorRing.classList.remove('is-view', 'is-pointer');
        cursorDot.classList.remove('is-hidden');
        if (cursorLabel) cursorLabel.textContent = '';
      });
    });

    // Magnetic pull effect
    document.querySelectorAll('.magnetic').forEach((el) => {
      el.addEventListener('mousemove', (e) => {
        const rect = el.getBoundingClientRect();
        const relX = e.clientX - rect.left - rect.width / 2;
        const relY = e.clientY - rect.top - rect.height / 2;
        el.style.transform = `translate(${relX * 0.22}px, ${relY * 0.22}px)`;
      });
      el.addEventListener('mouseleave', () => {
        el.style.transform = '';
      });
    });
  }

  // ── 3D Tilt Effect on Project Cards ───────
  if (isFinePointer) {
    document.querySelectorAll('.tilt-card').forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(900px) rotateX(${(-y * 6).toFixed(2)}deg) rotateY(${(x * 6).toFixed(2)}deg) translateY(-6px)`;
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
  }

  // ── Scroll Progress & Sticky Navbar ───────
  const nav = document.getElementById('nav');
  const scrollProgress = document.getElementById('scrollProgress');
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.getElementById('navLinks');

  const handleScroll = () => {
    const scrollY = window.scrollY;
    nav.classList.toggle('scrolled', scrollY > 40);

    if (scrollProgress) {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? (scrollY / docHeight) * 100 : 0;
      scrollProgress.style.width = `${progress}%`;
    }

    const pos = scrollY + 120;
    sections.forEach((section) => {
      const top = section.offsetTop;
      const height = section.offsetHeight;
      const id = section.getAttribute('id');
      const link = navLinks.querySelector(`a[href="#${id}"]`);
      if (link) {
        link.classList.toggle('active', pos >= top && pos < top + height);
      }
    });
  };
  window.addEventListener('scroll', handleScroll, { passive: true });

  // ── Mobile Nav Toggle ─────────────────────
  const navToggle = document.getElementById('navToggle');
  navToggle.addEventListener('click', () => {
    navToggle.classList.toggle('open');
    navLinks.classList.toggle('open');
  });
  navLinks.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      navToggle.classList.remove('open');
      navLinks.classList.remove('open');
    });
  });

  // ── Scroll-Reveal Observer ────────────────
  const animateElements = document.querySelectorAll('.animate-on-scroll');
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry, idx) => {
        if (entry.isIntersecting) {
          setTimeout(() => {
            entry.target.classList.add('visible');
          }, idx * 70);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
  );
  animateElements.forEach((el) => observer.observe(el));

  // ── Portfolio Category Filter ─────────────
  const filterBtns = document.querySelectorAll('.work__filter');
  const cards      = document.querySelectorAll('.work__card');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.filter;

      cards.forEach((card) => {
        if (filter === 'all' || card.dataset.category === filter) {
          card.classList.remove('hidden');
          card.style.opacity = '0';
          card.style.transform = 'translateY(18px)';
          requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              card.style.transition = 'opacity 0.45s ease, transform 0.45s ease';
              card.style.opacity = '1';
              card.style.transform = 'translateY(0)';
            });
          });
        } else {
          card.classList.add('hidden');
        }
      });
    });
  });

  // ── Project Case-Study Modal ──────────────
  const modal        = document.getElementById('projectModal');
  const modalBackdrop = document.getElementById('modalBackdrop');
  const modalClose   = document.getElementById('modalClose');
  const modalCat     = document.getElementById('modalCat');
  const modalTitle   = document.getElementById('modalTitle');
  const modalDesc    = document.getElementById('modalDesc');
  const modalClient  = document.getElementById('modalClient');
  const modalTools   = document.getElementById('modalTools');
  const modalBehanceLink = document.getElementById('modalBehanceLink');

  const closeModal = () => {
    if (!modal) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
  };

  cards.forEach((card) => {
    card.addEventListener('click', () => {
      if (!modal) return;
      modalCat.textContent    = card.dataset.cat || '';
      modalTitle.textContent  = card.dataset.title || '';
      modalDesc.textContent   = card.dataset.desc || '';
      modalClient.textContent = card.dataset.client || '';
      modalTools.textContent  = card.dataset.tools || '';
      if (modalBehanceLink && card.dataset.url) {
        modalBehanceLink.href = card.dataset.url;
      }
      modal.classList.add('is-open');
      modal.setAttribute('aria-hidden', 'false');
    });
  });

  if (modalClose) modalClose.addEventListener('click', closeModal);
  if (modalBackdrop) modalBackdrop.addEventListener('click', closeModal);
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });

  // ── Counter Animation ─────────────────────
  const counters = document.querySelectorAll('.about__stat-number');
  const counterObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const el = entry.target;
          const target = parseInt(el.dataset.count, 10);
          let current = 0;
          const step = Math.max(target / 45, 0.12);
          const tick = () => {
            current += step;
            if (current < target) {
              el.textContent = Math.floor(current);
              requestAnimationFrame(tick);
            } else {
              el.textContent = target;
            }
          };
          requestAnimationFrame(tick);
          counterObserver.unobserve(el);
        }
      });
    },
    { threshold: 0.5 }
  );
  counters.forEach((c) => counterObserver.observe(c));

  // ── Contact Form → Redirect to WhatsApp ───
  const form = document.getElementById('contactForm');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const btn = form.querySelector('button[type="submit"]');
      const originalText = btn.textContent;
      const name    = (document.getElementById('name')?.value || '').trim();
      const email   = (document.getElementById('email')?.value || '').trim();
      const subject = (document.getElementById('subject')?.value || '').trim();
      const message = (document.getElementById('message')?.value || '').trim();

      const text = [
        name || email ? `Hi Abishek, I'm ${name || 'a visitor'}${email ? ` (${email})` : ''}.` : `Hi Abishek, I saw your portfolio and would like to discuss a project!`,
        subject ? `Subject: ${subject}` : '',
        message ? `Message: ${message}` : ''
      ].filter(Boolean).join('\n');

      const waUrl = `https://wa.me/9779820230198?text=${encodeURIComponent(text)}`;

      btn.textContent = 'Redirecting to WhatsApp...';
      btn.style.background = '#25d366';
      btn.style.borderColor = '#25d366';
      form.reset();

      window.location.href = waUrl;
    });
  }
});
