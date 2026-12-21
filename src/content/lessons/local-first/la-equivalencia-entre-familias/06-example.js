// El estado es el conjunto de operaciones vistas; la mezcla es la union
const mezclarRegistro = (a, b) => new Map([...a, ...b]); // clave: id de operacion

function proyectar(registro, inicial) {
  return [...registro.values()]
    .sort(porOrdenCausalYDesempate)
    .reduce(efectuar, inicial);
}
