function Formulario() {
  const [campos, setCampos] = createSignal(["", "", ""]);
  const editar = (i: number, v: string) =>
    setCampos((c) => c.map((x, k) => (k === i ? v : x)));

  return (
    <Index each={campos()}>
      {(campo, i) => (
        <input value={campo()} onInput={(e) => editar(i, e.currentTarget.value)} />
      )}
    </Index>
  );
}
