function PanelPedidos() {
  // servidor: verdad remota, vive en la cache y solo se lee
  const { data: pedidos, isPending } = useQuery({
    queryKey: ['pedidos'], queryFn: traerPedidos,
  });

  // navegable: el filtro vive en la URL, compartible y restaurable
  const [estado] = useSearchParam('estado');

  // cliente: preferencia propia, vive en un store ligero
  const compacto = useUI((s) => s.vistaCompacta);

  // flujo critico: el alta de un pedido es una maquina con modos
  const [snapshot, enviar] = useMachine(maquinaAlta);

  if (isPending) return <Cargando />;
  const visibles = pedidos.filter((p) => p.estado === estado);
  return <Tabla filas={visibles} compacta={compacto} onNuevo={() => enviar({ type: 'abrir' })} />;
}
