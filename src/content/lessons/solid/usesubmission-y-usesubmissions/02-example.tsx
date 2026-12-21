import { Show } from "solid-js";
import { useSubmission } from "@solidjs/router";

function FormNota() {
  const envio = useSubmission(crearNota);
  return (
    <form action={crearNota} method="post">
      <input name="texto" />
      <button type="submit" disabled={envio.pending}>
        {envio.pending ? "Guardando…" : "Guardar"}
      </button>

      <Show when={envio.error}>
        {(err) => (
          <p role="alert">
            {err().message}
            <button type="button" onClick={() => envio.retry()}>Reintentar</button>
            <button type="button" onClick={() => envio.clear()}>Descartar</button>
          </p>
        )}
      </Show>
    </form>
  );
}
