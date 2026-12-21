// Dos componentes, un dueno: ambos leen de la cache con la misma clave.
function Cabecera() {
  const { data } = useQuery({ queryKey: ['pedidos'], queryFn: traer }); // no copia
  return <Contador n={data?.length ?? 0} />;
}
function Tabla() {
  const { data } = useQuery({ queryKey: ['pedidos'], queryFn: traer }); // deduplica
  return <Filas datos={data ?? []} />;
}
// una sola peticion, una sola verdad; ninguno guarda una copia en un store
