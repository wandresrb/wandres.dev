// bien: doble es una funcion que el insert puede releer
function Contador(props: { count: () => number }) {
  const doble = () => props.count() * 2;  // derivacion reactiva
  return <span>{doble()}</span>;          // insert(el, doble): vivo
}
