/* ═══════════════════════════════════════════
   CONTACT MODULE — WhatsApp Redirect
   ═══════════════════════════════════════════ */
export function initContact() {
  const form = document.getElementById('contactForm');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const btn = form.querySelector('button[type="submit"]');
    const name    = (document.getElementById('name')?.value || '').trim();
    const email   = (document.getElementById('email')?.value || '').trim();
    const subject = (document.getElementById('subject')?.value || '').trim();
    const message = (document.getElementById('message')?.value || '').trim();

    const text = [
      name || email
        ? `Hi Abishek, I'm ${name || 'a visitor'}${email ? ` (${email})` : ''}.`
        : 'Hi Abishek, I saw your portfolio and would like to discuss a project!',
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
