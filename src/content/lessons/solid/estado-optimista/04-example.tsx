const borrando = useSubmissions(borrarNota);
const estaBorrando = (id: string) =>
  borrando.some((e) => e.pending && e.input[0] === id);

<For each={notas()}>
  {(n) => (
    <Show when={!estaBorrando(n.id)}>
      <li>
        {n.texto}
        <form action={borrarNota.with(n.id)} method="post">
          <button type="submit">Borrar</button>
        </form>
      </li>
    </Show>
  )}
</For>
