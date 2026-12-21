function Visor(props) {
  console.log("cuerpo de Visor"); // se imprime UNA vez en toda la vida del componente
  return <p>{props.valor}</p>;     // esto, en cambio, se actualiza en cada cambio de valor
}
