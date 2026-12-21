export function BotonEnviar() {
  const store = useAppStore();
  const dispatch = useAppDispatch();

  const enviar = () => {
    // lectura puntual sin suscribir el componente, y con RootState tipado
    const borrador = store.getState().formulario.borrador;
    if (borrador.texto.length > 0) dispatch(enviado(borrador));
  };

  return null;
}
