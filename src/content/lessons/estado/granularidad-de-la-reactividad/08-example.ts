// instrumentacion minima para medir granularidad efectiva
const ejecuciones = new Map<string, number>()
function contar(nombre: string): void {
  ejecuciones.set(nombre, (ejecuciones.get(nombre) ?? 0) + 1)
}
// se llama al principio de cada componente o expresion reactiva
// tras una interaccion: cuantas entradas hay y cual es la suma total
