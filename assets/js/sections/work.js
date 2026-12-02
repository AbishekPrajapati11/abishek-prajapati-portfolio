/* ═══════════════════════════════════════════
   WORK MODULE — 3D Tilt, Filters & Modal
   ═══════════════════════════════════════════ */
export function initWork() {
  const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (isFinePointer) {
    document.querySelectorAll('.tilt-card').forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(900px) rotateX(${(-y * 6).toFixed(2)}deg) rotateY(${(x * 6).toFixed(2)}deg) translateY(-6px)`;
      });
      card.addEventListener('mouseleave', () => { card.style.transform = ''; });
    });
  }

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

  const modal            = document.getElementById('projectModal');
  const modalBackdrop    = document.getElementById('modalBackdrop');
  const modalClose       = document.getElementById('modalClose');
  const modalCat         = document.getElementById('modalCat');
  const modalTitle       = document.getElementById('modalTitle');
  const modalDesc        = document.getElementById('modalDesc');
  const modalClient      = document.getElementById('modalClient');
  const modalTools       = document.getElementById('modalTools');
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
      if (modalBehanceLink && card.dataset.url) modalBehanceLink.href = card.dataset.url;
      modal.classList.add('is-open');
      modal.setAttribute('aria-hidden', 'false');
    });
  });

  if (modalClose) modalClose.addEventListener('click', closeModal);
  if (modalBackdrop) modalBackdrop.addEventListener('click', closeModal);
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });
}
