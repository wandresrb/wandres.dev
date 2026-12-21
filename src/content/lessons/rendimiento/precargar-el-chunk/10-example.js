function precargarCuandoOcioso(urls) {
const lanzar = () => {
    for (const u of urls) {
      const l = document.createElement('link');
      l.rel = 'prefetch'; l.as = 'script'; l.href = u;
      document.head.append(l);
    }
};
if ('requestIdleCallback' in window) requestIdleCallback(lanzar, { timeout: 3000 });
else addEventListener('load', () => setTimeout(lanzar, 1500), { once: true });
}
