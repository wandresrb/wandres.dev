// Dibuja el contorno de cada elemento con un color por profundidad
document.querySelectorAll('*').forEach((el, i) => {
  el.style.outline = `1px solid hsl(${(i * 37) % 360} 90% 50%)`;
});
