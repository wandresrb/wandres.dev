// Comprobacion previa: cuantas instancias vivas hay de una clase
// (queryObjects solo existe en la consola, no en codigo de la pagina)
// queryObjects(MiComponente);

// Alternativa programatica: un registro debil con contador, para desarrollo
const registroDeInstancias = (() => {
  const porClase = new Map();
  return {
    registrar(instancia) {
      const nombre = instancia.constructor.name;
      const entrada = porClase.get(nombre) || { creadas: 0, refs: [] };
      entrada.creadas++;
      entrada.refs.push(new WeakRef(instancia));
      porClase.set(nombre, entrada);
    },
    informe() {
      const filas = [];
      for (const [nombre, e] of porClase) {
        const vivas = e.refs.filter(r => r.deref()).length;
        filas.push({ clase: nombre, creadas: e.creadas, vivas, liberadas: e.creadas - vivas });
      }
      console.table(filas.sort((a, b) => b.vivas - a.vivas));
      return filas;
    }
  };
})();

// Uso: llama a registroDeInstancias.registrar(this) en el constructor
// de las clases que quieras vigilar, solo en desarrollo.
window.registroDeInstancias = registroDeInstancias;
