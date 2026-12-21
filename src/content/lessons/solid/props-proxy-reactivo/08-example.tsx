function Visor(props: { valor: number; etiqueta: string }) {
  createEffect(() => {
    // se re-ejecuta cada vez que props.valor cambia, y solo entonces
    console.log(props.etiqueta, props.valor);
  });
  return <p>{props.valor}</p>;
}
