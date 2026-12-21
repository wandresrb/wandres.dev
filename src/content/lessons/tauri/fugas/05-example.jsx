// React
useEffect(() => {
  let unlisten;
  listen('catalogo-actualizado', (e) => refrescar(e.payload)).then((f) => (unlisten = f));
  return () => unlisten?.();
}, []);
