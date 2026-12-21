/**
 * Registro de recursos. Todo lo que se crea se apunta aqui,
 * y destruir libera en orden inverso al de creacion.
 */
export function crearRegistro() {
  const acciones = [];

  return {
    /** Apunta una funcion de limpieza y devuelve el recurso */
    anotar(recurso, liberar) {
      acciones.push(liberar);
      return recurso;
    },

    /** Atajo para cualquier objeto de Three con dispose() */
    conDispose(recurso) {
      acciones.push(() => recurso.dispose());
      return recurso;
    },

    /** Atajo para escuchadores de eventos */
    escuchar(objetivo, tipo, manejador, opciones) {
      objetivo.addEventListener(tipo, manejador, opciones);
      acciones.push(() => objetivo.removeEventListener(tipo, manejador, opciones));
    },

    /** Atajo para observadores */
    observador(obs) {
      acciones.push(() => obs.disconnect());
      return obs;
    },

    /** Libera todo en orden inverso */
    destruir() {
      for (let i = acciones.length - 1; i >= 0; i--) {
        try {
          acciones[i]();
        } catch (e) {
          console.warn('fallo al liberar un recurso', e);
        }
      }
      acciones.length = 0;
    },
  };
}
