/* Dark is the only theme. This stub keeps the PhysicaTheme API that other scripts call, forces dark, and removes the old saved light/dark choice from the browser. */
(() => {
  try { localStorage.removeItem('physica-theme') } catch {}
  const d = document.documentElement;
  d.dataset.theme = 'dark'; d.style.colorScheme = 'dark';
  window.PhysicaTheme = { wrapContext: c => c, setTheme() {}, toggle() {}, mountToggle: () => null, current: 'dark', names: ['dark'] };
})();
