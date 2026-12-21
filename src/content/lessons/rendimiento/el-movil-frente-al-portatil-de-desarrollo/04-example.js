const clase = (() => {
  const mem = navigator.deviceMemory ?? 8;       // GB, redondeado por el navegador
  const nucleos = navigator.hardwareConcurrency ?? 8;
  if (mem <= 2 || nucleos <= 4) return 'baja';
  if (mem <= 4 || nucleos <= 6) return 'media';
  return 'alta';
})();
// Adjunta 'clase' a cada metrica que envies. Es la dimension que mas explica.
