import { onINP } from 'web-vitals/attribution';

onINP(({ value, attribution: a }) => {
  navigator.sendBeacon('/telemetria/inp', JSON.stringify({
    valor: Math.round(value),
    entradaMs: Math.round(a.inputDelay),
    // Segundos transcurridos desde el inicio de la navegacion
    desdeCarga: Math.round(a.interactionTime / 1000),
    objetivo: a.interactionTarget,
  }));
});
