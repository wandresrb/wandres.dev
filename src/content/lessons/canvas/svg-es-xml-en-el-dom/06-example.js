const p = document.querySelector('#trazado');
const caja = p.getBBox();            // unidades de usuario, sin trazo
const enPantalla = p.getBoundingClientRect();   // pixeles CSS, con transformaciones
