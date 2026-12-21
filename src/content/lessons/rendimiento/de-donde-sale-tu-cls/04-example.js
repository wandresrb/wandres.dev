import { onCLS } from 'web-vitals/attribution';

onCLS(({ value, rating, attribution: a }) => {
  navigator.sendBeacon('/rum', JSON.stringify({
    metrica: 'CLS',
    valor: value,
    calificacion: rating,
    elemento: a.largestShiftTarget,      // selector del elemento del peor desplazamiento
    peorValor: a.largestShiftValue,      // puntuacion de ese desplazamiento
    instante: Math.round(a.largestShiftTime),
    estadoCarga: a.loadState,            // en que fase de la carga ocurrio
  }));
});
