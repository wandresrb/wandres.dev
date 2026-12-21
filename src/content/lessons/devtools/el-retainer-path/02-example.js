// Las tres estructuras que no impiden la recoleccion
(() => {
  // 1. Un mapa cuyas claves no se mantienen vivas por estar en el mapa
  const metadatos = new WeakMap();
  const asociar = (nodo, datos) => metadatos.set(nodo, datos);
  const leer = nodo => metadatos.get(nodo);

  // 2. Un conjunto debil, para marcar objetos sin retenerlos
  const yaProcesados = new WeakSet();
  const marcar = obj => yaProcesados.add(obj);
  const estaMarcado = obj => yaProcesados.has(obj);

  // 3. Una referencia debil explicita, cuando hace falta poder consultar
  function cacheDebil() {
    const almacen = new Map();
    return {
      guardar(clave, valor) { almacen.set(clave, new WeakRef(valor)); },
      obtener(clave) {
        const ref = almacen.get(clave);
        const v = ref && ref.deref();
        if (!v) almacen.delete(clave);   // limpieza perezosa de entradas muertas
        return v;
      },
      get tamano() { return almacen.size; }
    };
  }

  // Demostracion: el objeto se libera aunque este en las tres estructuras
  let temporal = { id: 'se-va-a-liberar', carga: new Array(50000).fill(0) };
  asociar(temporal, { creado: Date.now() });
  marcar(temporal);
  const cache = cacheDebil();
  cache.guardar('clave', temporal);

  console.log('Antes de soltar:', leer(temporal), estaMarcado(temporal), !!cache.obtener('clave'));
  temporal = null;
  console.log('Referencia soltada. Fuerza recoleccion desde el panel de memoria y');
  console.log('comprueba que el objeto no aparece en el siguiente snapshot.');

  window.__cacheDebil = cache;
})();
