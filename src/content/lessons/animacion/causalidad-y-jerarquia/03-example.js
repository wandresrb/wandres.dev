// Situar el origen de la transformacion en el boton disparador.
function abrirMenu(boton, menu) {
  const b = boton.getBoundingClientRect();
  const m = menu.getBoundingClientRect();
  menu.style.setProperty('--origen-x', `${b.left + b.width / 2 - m.left}px`);
  menu.style.setProperty('--origen-y', `${b.top + b.height / 2 - m.top}px`);
  menu.dataset.abierto = '';
}
