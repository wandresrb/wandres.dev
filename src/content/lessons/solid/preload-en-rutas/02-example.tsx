// Sin preload: la peticion no arranca hasta que el componente existe
function Detalle(props: { id: string }) {
  const producto = createAsync(() => getProducto(props.id)); // pide AL montar
  return <Suspense fallback={<Esqueleto />}>{/* ... */}</Suspense>;
}
