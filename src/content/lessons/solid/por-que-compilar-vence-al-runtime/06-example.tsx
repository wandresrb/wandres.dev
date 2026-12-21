// Solid: derivacion sin memoria manual; el grafo la rastrea exacto
function Lista(props: { items: () => number[] }) {
  const total = () => props.items().reduce(suma, 0); // se relee solo si items cambia
  return <p>{total()}</p>;
}
