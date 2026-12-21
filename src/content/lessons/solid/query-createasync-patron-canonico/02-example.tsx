// Ingenuo: cada componente reinventa la peticion, sin coordinacion ni cache
async function Ficha(props: { id: string }) {
  const res = await fetch(`/api/productos/${props.id}`);
  const producto = await res.json();
  return <h1>{producto.nombre}</h1>;
}
