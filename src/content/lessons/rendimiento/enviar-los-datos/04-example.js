addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') {
    volcar();
  }
});
