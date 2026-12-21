document.querySelectorAll('.dibujar').forEach((forma) => {
  const l = forma.getTotalLength();
  forma.style.setProperty('--longitud', l);
});
