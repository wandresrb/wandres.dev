function inicializarMenu() {
  const boton = document.querySelector('.menu-boton');
  boton?.addEventListener('click', () => {
    document.querySelector('.menu')?.classList.toggle('abierto');
  });
}

// se ejecuta en la carga inicial y en cada navegacion posterior
document.addEventListener('astro:page-load', inicializarMenu);
