const desplegable = document.querySelector('.desplegable');
const cabecera = desplegable.querySelector('.cabecera');

cabecera.addEventListener('click', () => {
  const abierto = desplegable.toggleAttribute('data-abierto');
  cabecera.setAttribute('aria-expanded', String(abierto));
});
