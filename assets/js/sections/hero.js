/* ═══════════════════════════════════════════
   HERO MODULE — Kinetic Text & 3D Stage Parallax
   ═══════════════════════════════════════════ */
export function initHero() {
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

  const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const heroGlow = document.getElementById('heroGlow');
  if (isFinePointer) {
    window.addEventListener('mousemove', (e) => {
      if (window.scrollY >= window.innerHeight) return;
      const normX = e.clientX / window.innerWidth - 0.5;
      const normY = e.clientY / window.innerHeight - 0.5;
      if (heroGlow) {
        heroGlow.style.transform = `translate(calc(-50% + ${normX * 60}px), calc(-50% + ${normY * 60}px))`;
      }
      document.querySelectorAll('.hero__float-card[data-depth]').forEach((card) => {
        const depth = parseFloat(card.dataset.depth || '0.05') * 280;
        card.style.marginLeft = `${normX * depth}px`;
        card.style.marginTop  = `${normY * depth}px`;
      });
    }, { passive: true });
  }
}
