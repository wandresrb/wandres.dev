// paso previo: los componentes ya no conocen el store, solo el dominio
export function useTema() {
  return useSelector((s: RootState) => s.ui.tema)
}

export function useCambiarTema() {
  const dispatch = useDispatch()
  return (tema: Tema) => dispatch(uiSlice.actions.setTema(tema))
}
