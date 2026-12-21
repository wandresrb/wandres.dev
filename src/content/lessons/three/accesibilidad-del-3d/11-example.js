const teclas = new Set();

lienzo.addEventListener('keydown', (e) => {
  // La salida siempre disponible: sin esto es una trampa de teclado
  if (e.key === 'Escape') {
    lienzo.blur();
    return;
  }

  // Tabulador NO se captura: tiene que poder salir navegando
  if (e.key === 'Tab') return;

  const gestionadas = [
    'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight',
    '+', '-', 'Home', ' ',
  ];
  if (!gestionadas.includes(e.key)) return;

  e.preventDefault();
  teclas.add(e.key);

  if (e.key === 'Home') restablecerCamara();
  if (e.key === ' ') alternarRotacionAutomatica();
});

lienzo.addEventListener('keyup', (e) => teclas.delete(e.key));
lienzo.addEventListener('blur', () => teclas.clear());
