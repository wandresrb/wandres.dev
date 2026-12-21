const cargadores = {
  es: () => import('./i18n/es.js'),
  en: () => import('./i18n/en.js'),
  pt: () => import('./i18n/pt.js'),
};

async function cargarIdioma(codigo) {
  const cargar = cargadores[codigo] ?? cargadores.es;
  return (await cargar()).default;
}
