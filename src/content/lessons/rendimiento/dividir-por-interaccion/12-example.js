document.querySelectorAll('.fachada-video').forEach((f) => {
  f.addEventListener('pointerenter', () => {
    for (const origen of ['https://www.youtube-nocookie.com', 'https://i.ytimg.com']) {
      const l = document.createElement('link');
      l.rel = 'preconnect'; l.href = origen; l.crossOrigin = '';
      document.head.append(l);
    }
  }, { once: true, passive: true });
});
