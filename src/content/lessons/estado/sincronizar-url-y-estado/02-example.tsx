// ANTIPATRON: dos fuentes de verdad para el mismo hecho
function Listado() {
  const [page, setPage] = useState(1);          // fuente A: memoria

  useEffect(() => {                              // A escucha a B (la URL)
    const p = new URLSearchParams(location.search);
    setPage(Number(p.get('page') ?? '1'));
  }, [location.search]);

  useEffect(() => {                              // B escucha a A
    const p = new URLSearchParams(location.search);
    p.set('page', String(page));
    history.replaceState(null, '', `?${p}`);     // ...que vuelve a disparar el de arriba
  }, [page]);
  // dos efectos que se escuchan mutuamente: bucle o desincronizacion
}
