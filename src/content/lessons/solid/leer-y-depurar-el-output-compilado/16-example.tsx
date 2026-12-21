function Panel(props: { abierto: () => boolean }) {
  console.log("cuerpo", props.abierto());                     // imprime UNA vez, al crear
  createEffect(() => console.log("effect", props.abierto())); // imprime en cada cambio
  return <span>{props.abierto() ? "abierto" : "cerrado"}</span>;
}
