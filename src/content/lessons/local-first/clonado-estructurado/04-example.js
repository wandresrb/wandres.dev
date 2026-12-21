store.put({ id: 1, activo: true });                  // ok: la clave es 1
store.put({ id: null });                             // DataError: null no es clave
store.put({ id: [2026, "abril"] });                  // ok: array de clave valida
store.put({ id: { compuesta: true } });              // DataError: objeto no es clave
