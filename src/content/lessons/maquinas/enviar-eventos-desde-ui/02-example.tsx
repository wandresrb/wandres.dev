export function Editor() {
  const [state, send] = useMachine(maquinaFormulario);

  return (
    <form onSubmit={(e) => { e.preventDefault(); send({ type: "GUARDAR" }); }}>
      <button type="submit">Guardar</button>
      <button type="button" onClick={() => send({ type: "CANCELAR" })}>Cancelar</button>
    </form>
  );
}
