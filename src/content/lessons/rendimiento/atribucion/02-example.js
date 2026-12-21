import { onCLS, onINP, onLCP } from 'web-vitals/attribution';

function resumir(metrica) {
  const base = {
    nombre: metrica.name,
    valor: Math.round(metrica.value * (metrica.name === 'CLS' ? 10000 : 1)),
    id: metrica.id,
    tipoNavegacion: metrica.navigationType,
  };

  const a = metrica.attribution;

  switch (metrica.name) {
    case 'LCP':
      return { ...base,
        elemento: a.target,
        recurso: a.url,
        ttfb: Math.round(a.timeToFirstByte),
        retrasoCarga: Math.round(a.resourceLoadDelay),
        duracionCarga: Math.round(a.resourceLoadDuration),
        retrasoRender: Math.round(a.elementRenderDelay),
      };
    case 'INP':
      return { ...base,
        elemento: a.interactionTarget,
        tipo: a.interactionType,
        estadoCarga: a.loadState,
        retrasoEntrada: Math.round(a.inputDelay),
        procesamiento: Math.round(a.processingDuration),
        presentacion: Math.round(a.presentationDelay),
        scriptMasLargo: a.longestScript?.entry?.sourceURL,
      };
    case 'CLS':
      return { ...base,
        elemento: a.largestShiftTarget,
        instante: Math.round(a.largestShiftTime),
        valorMayor: Math.round(a.largestShiftValue * 10000),
        estadoCarga: a.loadState,
      };
  }
}
