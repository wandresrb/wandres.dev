// Leer un token del tema y usarlo dentro del canvas
const raiz = getComputedStyle(document.documentElement);
ctx.fillStyle = raiz.getPropertyValue('--acento').trim() || '#89b4fa';
ctx.fillRect(10, 10, 100, 40);
