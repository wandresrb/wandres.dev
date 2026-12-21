function Roto(props) {
  // el cuerpo corre UNA vez: este if usa el valor inicial y ya
  if (props.cargando) {
    return <Spinner />; // si arranca cargando, se queda en Spinner PARA SIEMPRE
  }
  return <Datos valor={props.datos} />;
}
