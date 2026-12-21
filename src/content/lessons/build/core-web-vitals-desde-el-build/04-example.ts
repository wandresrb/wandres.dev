// Reporta metricas de campo con atribucion al origen del problema
import { onLCP, onINP, onCLS } from "web-vitals/attribution";

function report(metric) {
  navigator.sendBeacon("/rum", JSON.stringify({
    name: metric.name,
    value: metric.value,
    // attribution: elemento LCP, script culpable, selector del target de INP
    attribution: metric.attribution,
  }));
}

onLCP(report);
onINP(report);
onCLS(report);
