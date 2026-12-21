// medir los vitals reales de tus usuarios
import { onLCP, onCLS, onINP } from 'web-vitals';

function reportar(metric) {
  navigator.sendBeacon('/vitals', JSON.stringify(metric));
}
onLCP(reportar);
onCLS(reportar);
onINP(reportar);
