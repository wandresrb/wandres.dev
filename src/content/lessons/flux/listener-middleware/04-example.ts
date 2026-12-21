import { buscar, consultar, mostrar } from "./busquedaSlice";

startAppListening({
  actionCreator: buscar,
  effect: async (action, api) => {
    api.cancelActiveListeners(); // mata la ejecucion previa: esto es take-latest
    await api.delay(300); // debounce; si llega otra busqueda antes, esta se cancela aqui
    const resultados = await api.dispatch(consultar(action.payload)).unwrap();
    api.dispatch(mostrar(resultados));
  },
});

startAppListening({
  actionCreator: abrirAsistente,
  effect: async (action, api) => {
    // take: pausa hasta que llegue aceptar o cancelar; el mismo handshake de saga
    const [confirmado] = await api.take(
      (a) => aceptar.match(a) || cancelar.match(a),
    );
    if (aceptar.match(confirmado)) await api.dispatch(guardar()).unwrap();
  },
});
