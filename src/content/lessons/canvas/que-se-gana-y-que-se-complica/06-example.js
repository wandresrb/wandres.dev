// Hilo principal
function enviarTema() {
  const estilo = getComputedStyle(document.documentElement);
  worker.postMessage({
    tipo: 'tema',
    colores: {
      fondo: estilo.getPropertyValue('--fondo').trim(),
      trazo: estilo.getPropertyValue('--trazo').trim(),
      acento: estilo.getPropertyValue('--acento').trim(),
    },
  });
}
enviarTema();
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', enviarTema);
