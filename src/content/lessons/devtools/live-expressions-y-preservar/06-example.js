addEventListener('pagehide', e => {
  console.warn('pagehide, persisted =', e.persisted);
});
