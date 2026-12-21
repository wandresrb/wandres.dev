// PATRON: una sola fuente. La URL manda; la vista se deriva; la interaccion reescribe la URL
function Listado() {
  const page = useMemo(() => {
    const p = new URLSearchParams(location.search);
    const n = Number(p.get('page'));
    return Number.isInteger(n) && n >= 1 ? n : 1;   // derivar, no almacenar
  }, [location.search]);

  function irA(n: number) {
    const p = new URLSearchParams(location.search);
    p.set('page', String(n));
    history.pushState(null, '', `?${p}`);           // escribir, sin setState paralelo
  }
  // no hay useState de page, asi que no hay nada que pueda desincronizarse
}
