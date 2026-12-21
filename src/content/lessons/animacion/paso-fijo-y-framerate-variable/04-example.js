document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') anterior = null;   // el proximo frame tendra dt 0
});
