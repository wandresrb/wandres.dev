// Redibujar a mayor resolucion justo antes de imprimir
addEventListener('beforeprint', () => dibujarA(4));   // 4 veces el tamano CSS
addEventListener('afterprint', () => dibujarA(devicePixelRatio));
