import { deleteAll, askOnce } from '/assets/js/consent.js?v=1';
document.getElementById('wipe').addEventListener('click', () => {
  deleteAll();
  document.getElementById('wipeNote').textContent = 'Deleted. Nothing from this site is saved in this browser now.';
  askOnce();
});
