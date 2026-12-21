// Dos conjuntos que solo crecen, y una vista derivada al leer
const vacio = () => ({ anadidos: new Set(), borrados: new Set() });

const anadir = (s, x) => ({ ...s, anadidos: new Set([...s.anadidos, x]) });
const borrar = (s, x) => ({ ...s, borrados: new Set([...s.borrados, x]) });

const join = (a, b) => ({
  anadidos: new Set([...a.anadidos, ...b.anadidos]),
  borrados: new Set([...a.borrados, ...b.borrados]),
});

const ver = (s) => new Set([...s.anadidos].filter((x) => !s.borrados.has(x)));
// El estado interno solo sube. Lo que mengua es la vista, que no es el estado.
