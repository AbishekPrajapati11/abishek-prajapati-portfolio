/* ═══════════════════════════════════════════
   CURSOR & PRELOADER MODULE
   ═══════════════════════════════════════════ */
export function initCursorAndPreloader() {
  const preloader = document.getElementById('preloader');
  window.setTimeout(() => {
    if (preloader) preloader.classList.add('is-done');
    document.body.classList.add('is-loaded');
  }, 850);

  const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const cursorDot   = document.getElementById('cursorDot');
  const cursorRing  = document.getElementById('cursorRing');
  const cursorLabel = document.getElementById('cursorLabel');

  if (!isFinePointer || !cursorDot || !cursorRing) return;

  document.body.classList.add('has-custom-cursor');
  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;
  let ringX = mouseX;
  let ringY = mouseY;

  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    cursorDot.style.left = `${mouseX}px`;
    cursorDot.style.top  = `${mouseY}px`;
  }, { passive: true });

  const renderCursor = () => {
    ringX += (mouseX - ringX) * 0.16;
    ringY += (mouseY - ringY) * 0.16;
    cursorRing.style.left = `${ringX}px`;
    cursorRing.style.top  = `${ringY}px`;
    requestAnimationFrame(renderCursor);
  };
  requestAnimationFrame(renderCursor);

  document.querySelectorAll('[data-cursor]').forEach((el) => {
    el.addEventListener('mouseenter', () => {
      if (el.dataset.cursor === 'view') {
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

  document.querySelectorAll('.magnetic').forEach((el) => {
    el.addEventListener('mousemove', (e) => {
      const rect = el.getBoundingClientRect();
      const relX = e.clientX - rect.left - rect.width / 2;
      const relY = e.clientY - rect.top - rect.height / 2;
      el.style.transform = `translate(${relX * 0.22}px, ${relY * 0.22}px)`;
    });
    el.addEventListener('mouseleave', () => { el.style.transform = ''; });
  });
}
