const svg = document.querySelector('#mapa');
let vista = { x: 0, y: 0, ancho: 800, alto: 600 };

function aplicar() {
  svg.setAttribute('viewBox', `${vista.x} ${vista.y} ${vista.ancho} ${vista.alto}`);
}

svg.addEventListener('wheel', e => {
  e.preventDefault();
  const caja = svg.getBoundingClientRect();
  // Punto bajo el cursor en unidades de usuario
  const ux = vista.x + (e.clientX - caja.left) / caja.width * vista.ancho;
  const uy = vista.y + (e.clientY - caja.top) / caja.height * vista.alto;
  const factor = Math.exp(e.deltaY * 0.0015);
  vista.ancho *= factor;
  vista.alto *= factor;
  // Mantener bajo el cursor el mismo punto del dibujo
  vista.x = ux - (e.clientX - caja.left) / caja.width * vista.ancho;
  vista.y = uy - (e.clientY - caja.top) / caja.height * vista.alto;
  aplicar();
}, { passive: false });
