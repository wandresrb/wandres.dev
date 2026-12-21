const fila = (a, b) => console.log('%c' + String(a).padEnd(24) + String(b).padStart(8), 'font-family:monospace');
fila('nodos en el documento', document.querySelectorAll('*').length);
fila('hojas de estilo', document.styleSheets.length);
fila('scripts', document.scripts.length);
