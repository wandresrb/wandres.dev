const cabecera = document.querySelector('header');

cabecera.addEventListener('animationstart', () => {
  // Se dispara al entrar en el rango, en cualquiera de los dos sentidos.
  cabecera.dataset.compacta = 'si';
});

cabecera.addEventListener('animationend', () => {
  // Se dispara al salir del rango, en cualquiera de los dos sentidos.
  delete cabecera.dataset.compacta;
});
