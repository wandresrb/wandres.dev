<For each={creando}>
  {(envio) => (
    <>
      <Show when={envio.pending}>
        <li class="fantasma">{String(envio.input[0].get("texto"))}</li>
      </Show>
      <Show when={envio.error}>
        <li class="fallida">
          No se pudo guardar «{String(envio.input[0].get("texto"))}»
          <button onClick={() => envio.retry()}>Reintentar</button>
        </li>
      </Show>
    </>
  )}
</For>
