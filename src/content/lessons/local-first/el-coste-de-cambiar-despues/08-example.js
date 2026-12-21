// Exportacion semantica: tu vocabulario, sin rastro de la libreria
export function exportar(doc) {
  return {
    formato: 1,                          // version de TU formato, no de la suya
    contenido: leerTextoPlano(doc),
    campos: leerCamposDelDominio(doc),
    relaciones: leerRelaciones(doc),
    historia: HISTORIA_ES_DATO ? leerHistoriaEnTusTerminos(doc) : null,
  };
}

// La comprobacion que convierte el exportador en un seguro de verdad
const ida = exportar(doc);
const vuelta = exportar(importar(ida));
assert(equivalentes(ida, vuelta)); // si falla, has perdido significado
