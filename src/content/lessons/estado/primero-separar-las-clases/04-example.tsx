function Panel({ id }: { id: string }) {
  const { data: pedidos } = useQuery({ queryKey: ['pedidos', id], queryFn: traer }); // servidor
  const tema = useSesion((s) => s.tema);           // cliente: dato de dominio propio
  const [abierto, setAbierto] = useState(false);   // ui: efimero y local
  const [filtro] = useSearchParam('filtro');       // url: navegable y compartible
  return <Vista pedidos={pedidos} tema={tema} abierto={abierto} filtro={filtro} />;
}
