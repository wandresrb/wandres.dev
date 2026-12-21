// Carrusel infinito: el indice siempre cae dentro del array.
const siguiente = gsap.utils.wrap(0, diapositivas.length);
let actual = 0;

botonSiguiente.onclick = () => mostrar(actual = siguiente(actual + 1));
botonAnterior.onclick  = () => mostrar(actual = siguiente(actual - 1));
