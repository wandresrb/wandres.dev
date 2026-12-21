// el corazon de Redux cabe en unas lineas: dispatch es casi trivial
function createStore(reducer) {
  let estado = reducer(undefined, { type: "@@INIT" });
  const oyentes = [];

  return {
    getState: () => estado,
    dispatch(accion) {
      estado = reducer(estado, accion); // toda la logica esta en el reducer
      oyentes.forEach((oyente) => oyente());
      return accion;
    },
    subscribe(oyente) {
      oyentes.push(oyente);
      return () => oyentes.splice(oyentes.indexOf(oyente), 1);
    },
  };
}
