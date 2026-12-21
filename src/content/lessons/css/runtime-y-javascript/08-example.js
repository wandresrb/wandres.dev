const panel = document.querySelector('.panel');
let pendiente = false;
let ultimoX = 0, ultimoY = 0;

panel.addEventListener('pointermove', (evento) => {
  const caja = panel.getBoundingClientRect();
  ultimoX = evento.clientX - caja.left;
  ultimoY = evento.clientY - caja.top;
  if (pendiente) return;
  pendiente = true;
  requestAnimationFrame(() => {
    panel.style.setProperty('--px', ultimoX + 'px');
    panel.style.setProperty('--py', ultimoY + 'px');
    pendiente = false;
  });
});
