// Los tres errores que hacen que removeEventListener no quite nada
const el = document.createElement('div');

// Error 1: funcion flecha creada al vuelo en las dos llamadas.
// Son dos funciones distintas: la baja no encuentra nada que quitar.
el.addEventListener('click', () => manejar());
el.removeEventListener('click', () => manejar());   // no hace nada

// Error 2: enlace al vuelo. bind devuelve una funcion nueva cada vez.
class Componente {
  montar(el) { el.addEventListener('click', this.alPulsar.bind(this)); }
  desmontar(el) { el.removeEventListener('click', this.alPulsar.bind(this)); } // no hace nada
  alPulsar() {}
}

// Error 3: opciones distintas. La fase de captura forma parte de la identidad.
el.addEventListener('scroll', manejar, true);
el.removeEventListener('scroll', manejar);          // no hace nada: falta true

function manejar() {}

// Las tres formas correctas
const manejador = () => manejar();
el.addEventListener('click', manejador);
el.removeEventListener('click', manejador);          // si funciona

class ComponenteBien {
  alPulsar = () => {};                                // campo de clase: una sola funcion
  montar(el) { el.addEventListener('click', this.alPulsar); }
  desmontar(el) { el.removeEventListener('click', this.alPulsar); }
}

const control = new AbortController();
el.addEventListener('scroll', manejar, { capture: true, signal: control.signal });
control.abort();                                     // funciona sin repetir opciones
