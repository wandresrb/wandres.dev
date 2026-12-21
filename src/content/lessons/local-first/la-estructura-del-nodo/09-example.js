const RAIZ = { contador: 0, replica: "" };
const clave = (id) => `${id.contador}@${id.replica}`;

function comparar(a, b) {
  if (a.contador !== b.contador) return a.contador - b.contador;
  return a.replica < b.replica ? -1 : a.replica > b.replica ? 1 : 0;
}

function crearReplica(replica) {
  const raiz = { id: RAIZ, padre: null, valor: "", borrado: true };
  return {
    replica,
    reloj: 0,
    lista: [raiz],                              // linealizacion, no arbol explicito
    indice: new Map([[clave(RAIZ), raiz]]),     // de sello a nodo, en tiempo constante
    pendientes: []                              // operaciones cuyo padre aun no llego
  };
}
