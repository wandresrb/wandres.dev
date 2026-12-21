// Desglose de la navegacion principal por fases.
const nav = performance.getEntriesByType('navigation')[0];

const fases = {
  redireccion: nav.redirectEnd - nav.redirectStart,
  cache:       nav.domainLookupStart - nav.fetchStart,
  dns:         nav.domainLookupEnd - nav.domainLookupStart,
  tcp:         nav.connectEnd - nav.connectStart,
  tls:         nav.secureConnectionStart > 0
                 ? nav.connectEnd - nav.secureConnectionStart
                 : 0,
  peticion:    nav.responseStart - nav.requestStart,
  respuesta:   nav.responseEnd - nav.responseStart,
};

console.table(
  Object.fromEntries(
    Object.entries(fases).map(([k, v]) => [k, Math.round(v)]),
  ),
);
