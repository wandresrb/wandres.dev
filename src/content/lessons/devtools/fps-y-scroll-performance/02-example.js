// Un escucha pasivo permite que el desplazamiento no espere al hilo principal
const contenedor = document.querySelector('main') || document.body;

// Mal: el navegador tiene que preguntar antes de desplazar
contenedor.addEventListener('touchstart', alTocar);

// Bien: promete que no se va a cancelar, el compositor sigue por su cuenta
contenedor.addEventListener('touchstart', alTocar, { passive: true });
contenedor.addEventListener('wheel', alGirar, { passive: true });

function alTocar(e) { /* no llama a preventDefault */ }
function alGirar(e) { /* no llama a preventDefault */ }

// Auditoria rapida: encuentra escuchas no pasivos en los eventos criticos
(() => {
  const criticos = ['touchstart', 'touchmove', 'wheel', 'mousewheel'];
  const original = EventTarget.prototype.addEventListener;
  const sospechosos = [];
  EventTarget.prototype.addEventListener = function (tipo, fn, opciones) {
    if (criticos.includes(tipo)) {
      const pasivo = opciones && typeof opciones === 'object' ? opciones.passive : undefined;
      if (pasivo !== true) {
        sospechosos.push({ tipo, destino: this?.tagName || String(this), pila: new Error().stack.split('\n')[2]?.trim() });
      }
    }
    return original.call(this, tipo, fn, opciones);
  };
  window.escuchasNoPasivos = () => { console.table(sospechosos); return sospechosos; };
  console.log('Interceptando registros. Recarga o navega y ejecuta escuchasNoPasivos()');
})();
