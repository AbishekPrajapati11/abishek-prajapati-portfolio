// The form opens WhatsApp with the visitor's message filled in.
export function initContact() {
  const form = document.getElementById('contactForm');
  const note = document.getElementById('contactNote');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = form.elements.name.value.trim();
    const message = form.elements.message.value.trim();
    const email = form.elements.email.value.trim();
    const subject = form.elements.subject.value.trim();
    if (!name || !message) {
      note.textContent = 'Fill in your name and message first.';
      return;
    }
    const text = [
      `Hi Abishek, I'm ${name}${email ? ` (${email})` : ''}.`,
      subject && `Subject: ${subject}`,
      message,
    ].filter(Boolean).join('\n');
    window.open(`https://wa.me/9779820230198?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
    note.textContent = 'WhatsApp opened in a new tab. Press send there to reach me.';
  });
}
