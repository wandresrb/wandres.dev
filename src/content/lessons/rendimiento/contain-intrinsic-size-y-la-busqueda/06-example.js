// Ejecútalo una vez sobre una pagina representativa sin content-visibility.
function estadisticasDeAltura(selector) {
  const alturas = Array.from(document.querySelectorAll(selector))
    .map((el) => el.getBoundingClientRect().height)
    .sort((a, b) => a - b);
  if (!alturas.length) return null;
  const p = (q) => Math.round(alturas[Math.min(alturas.length - 1,
                                               Math.floor(alturas.length * q))]);
  return {
    n: alturas.length,
    min: Math.round(alturas[0]),
    p50: p(0.5),
    p75: p(0.75),
    p90: p(0.9),
    max: Math.round(alturas[alturas.length - 1]),
  };
}

console.table(estadisticasDeAltura('.seccion'));
