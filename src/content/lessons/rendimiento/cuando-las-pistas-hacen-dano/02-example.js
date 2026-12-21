// Solo en Chromium. Si no existe, no anticipes de forma agresiva.
const c = navigator.connection;
const anticipar = c
  ? !c.saveData && ['4g'].includes(c.effectiveType)
  : false;

if (anticipar) {
  const l = document.createElement('link');
  l.rel = 'prefetch';
  l.href = '/js/panel.js';
  document.head.append(l);
}
