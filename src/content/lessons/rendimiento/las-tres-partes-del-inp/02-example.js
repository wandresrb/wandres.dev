import { onINP } from 'web-vitals/attribution';

onINP(({ value, rating, attribution: a }) => {
  const partes = {
    entradaMs: Math.round(a.inputDelay),
    procesamientoMs: Math.round(a.processingDuration),
    presentacionMs: Math.round(a.presentationDelay),
  };
  navigator.sendBeacon('/telemetria/inp', JSON.stringify({
    valor: Math.round(value),
    calificacion: rating,                    // 'good' | 'needs-improvement' | 'poor'
    ...partes,
    tipo: a.interactionType,                 // 'pointer' | 'keyboard'
    objetivo: a.interactionTarget,           // selector del elemento
    ruta: location.pathname,
    memoriaGB: navigator.deviceMemory ?? null,
    nucleos: navigator.hardwareConcurrency ?? null,
  }));
}, { reportAllChanges: false });
