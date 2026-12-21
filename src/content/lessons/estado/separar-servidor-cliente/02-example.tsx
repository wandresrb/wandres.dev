function Pantalla() {
  // servidor: solo lo leemos, vive en una cache
  const { data: pedidos } = useQuery({ queryKey: ["pedidos"], queryFn: traerPedidos });

  // cliente: lo poseemos, vive en un store ligero
  const temaOscuro = useUI((s) => s.temaOscuro);

  return <Lista pedidos={pedidos} oscuro={temaOscuro} />;
}
