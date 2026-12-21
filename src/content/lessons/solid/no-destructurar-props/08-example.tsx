function Guardar(props: { texto: string; onGuardar: (t: string) => void }) {
  // props.texto se lee al hacer clic, no antes: el valor siempre es el actual
  return <button onClick={() => props.onGuardar(props.texto)}>Guardar</button>;
}
