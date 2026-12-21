// planificador.js
const lecturas = [];
const escrituras = [];
let programado = false;

function ejecutar(cola) {
  for (let i = 0; i < cola.length; i++) {
    try {
      cola[i]();
    } catch (err) {
      // Un fallo en una tarea no puede tumbar el resto de la cola,
      // pero tampoco debe tragarse: se relanza fuera del bucle.
      setTimeout(() => {
        throw err;
      });
    }
  }
}

function vaciar() {
  programado = false;
  // Vaciamos las colas ANTES de ejecutar. Si un callback encola mas
  // trabajo, va al fotograma siguiente en vez de crecer el array
  // que estamos recorriendo.
  const l = lecturas.splice(0, lecturas.length);
  const e = escrituras.splice(0, escrituras.length);
  ejecutar(l);
  ejecutar(e);
}

function programar() {
  if (programado) return;
  programado = true;
  requestAnimationFrame(vaciar);
}

export function medir(fn) {
  lecturas.push(fn);
  programar();
}

export function mutar(fn) {
  escrituras.push(fn);
  programar();
}
