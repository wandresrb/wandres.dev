// Antipatron: selector en linea que crea una referencia nueva en cada accion
const visibles = useSelector((state) =>
  state.items.filter((i) => i.estado === state.filtro)
);
// react-redux compara por referencia: siempre distinta, re-render en cada dispatch
