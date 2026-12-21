// Error nueve, antes: una cache manuscrita con la mitad de las piezas que hacen falta.
const pedidos = useSelector(s => s.pedidos)
const cargando = useSelector(s => s.cargandoPedidos)
useEffect(() => { dispatch(traerPedidos()) }, [dispatch, filtro])

// Despues: la capa que ya resuelve clave, caducidad, deduplicacion e invalidacion.
const { data: pedidos, isPending } = useQuery({
  queryKey: ['pedidos', filtro],
  queryFn: () => traerPedidos(filtro),
})
