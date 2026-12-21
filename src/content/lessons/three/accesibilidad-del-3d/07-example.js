const lienzo = renderer.domElement;

// 1. Enfocable y anunciado como lo que es
lienzo.tabIndex = 0;
lienzo.setAttribute('role', 'application');
lienzo.setAttribute(
  'aria-label',
  'Visor 3D interactivo. Flechas para girar, más y menos para acercar, Escape para salir del visor.',
);
