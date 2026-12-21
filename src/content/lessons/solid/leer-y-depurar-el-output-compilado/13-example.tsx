// mal: doble se calcula una vez, en la creacion
function Contador(props: { count: () => number }) {
  const doble = props.count() * 2;   // numero plano, calculado al crear
  return <span>{doble}</span>;       // insert(el, doble): congelado
}
