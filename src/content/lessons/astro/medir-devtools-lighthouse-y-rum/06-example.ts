// Al precargar, deja una marca; al aterrizar, comprueba si acertaste
import { prefetch } from 'astro:prefetch';

export function precargarYMarcar(url: string) {
  sessionStorage.setItem('precargada', url);
  prefetch(url);
}

// En la pagina de destino
const previa = sessionStorage.getItem('precargada');
const acierto = previa === location.pathname;
navigator.sendBeacon('/metricas', JSON.stringify({ tipo: 'acierto', acierto }));
