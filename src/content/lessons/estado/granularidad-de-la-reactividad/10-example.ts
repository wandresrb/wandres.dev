// grano fino dentro de un mundo de grano grueso
const store = crearStore(estadoInicial)          // fuente externa al arbol
function Fila({ id }: { id: string }) {
  // solo este componente se invalida cuando cambia ESA entrada
  const item = useStore(store, s => s.porId[id])
  return <li>{item.nombre}</li>
}
// el contenedor se suscribe solo al array de identificadores
// insertar o editar un item no reejecuta las filas ajenas
