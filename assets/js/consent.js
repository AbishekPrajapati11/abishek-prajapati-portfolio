// Asks before keeping anything in the visitor's browser. Nothing here is sent anywhere.
// Accepted: settings and tool text stay in this browser until deleted.
// Declined: settings last until the tab is closed, and tool text is never saved.
const ANSWER = 'storage-answer';
const NAMES = ['motion', 'nepali-text'];

const safe = (fn) => { try { return fn(); } catch { return null; } };
export const answer = () => safe(() => localStorage.getItem(ANSWER));

export const store = {
  get: (name) => safe(() => sessionStorage.getItem(name) ?? localStorage.getItem(name)),
  // For settings.
  set: (name, value) => safe(() => (answer() === 'yes' ? localStorage : sessionStorage).setItem(name, value)),
  // For text people typed: only ever after "Accept".
  keep: (name, value) => { if (answer() === 'yes') safe(() => localStorage.setItem(name, value)); },
  remove: (name) => safe(() => { localStorage.removeItem(name); sessionStorage.removeItem(name); }),
};

export function deleteAll() {
  NAMES.forEach(store.remove);
  safe(() => localStorage.removeItem(ANSWER));
}

function reply(value) {
  if (value === 'no') NAMES.forEach((n) => safe(() => localStorage.removeItem(n)));
  safe(() => localStorage.setItem(ANSWER, value));
  if (value === 'yes') {
    // Settings changed before answering move over too.
    NAMES.forEach((n) => safe(() => {
      const v = sessionStorage.getItem(n);
      if (v !== null) { localStorage.setItem(n, v); sessionStorage.removeItem(n); }
    }));
  }
  document.dispatchEvent(new CustomEvent('storage-answer', { detail: value }));
}

export function askOnce() {
  if (answer() || document.querySelector('.consent')) return;
  const box = document.createElement('section');
  box.className = 'consent';
  box.setAttribute('aria-label', 'Cookies and saved data');
  box.innerHTML = `
    <p><b>Cookies and saved data</b> There are no tracking cookies here. If you accept, your settings and the text you type in the Nepali tool are saved in your own browser. I never get them. <a href="/privacy/">Read more</a></p>
    <div><button type="button" data-reply="yes">Accept</button><button type="button" data-reply="no">Decline</button></div>`;
  document.body.append(box);
  document.body.classList.add('has-consent');
  box.addEventListener('click', (e) => {
    const value = e.target.dataset?.reply;
    if (!value) return;
    reply(value);
    box.remove();
    document.body.classList.remove('has-consent');
  });
}

askOnce();
