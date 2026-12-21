// Carga bajo demanda con precarga oportunista, estado y manejo de errores
function cargadorPerezoso(importar, { nombre = 'modulo' } = {}) {
  let promesa = null;

  const cargar = () => {
    if (!promesa) {
      const t0 = performance.now();
      promesa = importar()
        .then(m => {
          performance.measure('carga de ' + nombre, { start: t0, end: performance.now() });
          return m;
        })
        .catch(e => {
          promesa = null;               // permitir reintento tras un fallo de red
          throw e;
        });
    }
    return promesa;
  };

  return {
    cargar,
    // Precarga cuando el navegador esta ocioso: el modulo estara listo antes
    // de que el usuario lo pida, sin competir con el arranque.
    precargar() {
      const cuandoSePueda = globalThis.requestIdleCallback ?? (fn => setTimeout(fn, 1500));
      cuandoSePueda(() => cargar().catch(() => {}));
    },
    // Precarga al acercar el puntero: casi siempre llega a tiempo
    precargarAlAcercarse(elemento) {
      const alHacer = () => { this.precargar(); quitar(); };
      const quitar = () => {
        elemento.removeEventListener('pointerenter', alHacer);
        elemento.removeEventListener('focus', alHacer);
      };
      elemento.addEventListener('pointerenter', alHacer, { once: true });
      elemento.addEventListener('focus', alHacer, { once: true });
    }
  };
}

// Uso completo y ejecutable
const editor = cargadorPerezoso(
  () => import('https://esm.sh/nanoid@5'),   // sustituye por tu modulo real
  { nombre: 'editor' }
);

const boton = document.createElement('button');
boton.textContent = 'Abrir editor';
document.body.append(boton);

// Precarga al acercar el puntero: el modulo llega antes que el clic
editor.precargarAlAcercarse(boton);

boton.onclick = async () => {
  boton.disabled = true;
  boton.textContent = 'Cargando...';
  try {
    const modulo = await editor.cargar();
    console.log('Modulo listo:', Object.keys(modulo));
    boton.textContent = 'Editor cargado';
  } catch (e) {
    boton.textContent = 'Error al cargar. Reintentar';
    boton.disabled = false;
    console.error(e);
  }
};
