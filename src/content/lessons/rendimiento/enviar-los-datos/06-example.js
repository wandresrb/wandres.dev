import { onCLS, onINP, onLCP, onFCP, onTTFB } from 'web-vitals';

const cola = new Set();

function encolar(metrica) {
  cola.add({
    nombre: metrica.name,
    valor: metrica.value,
    clasificacion: metrica.rating,
    id: metrica.id,
    tipoNavegacion: metrica.navigationType,
  });
}

function volcar() {
  if (cola.size === 0) return;

  const cuerpo = JSON.stringify({
    ruta: location.pathname,
    metricas: [...cola],
  });

  navigator.sendBeacon('/analitica', cuerpo);
  cola.clear();
}

onCLS(encolar);
onINP(encolar);
onLCP(encolar);
onFCP(encolar);
onTTFB(encolar);

addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') volcar();
});
