import { useSubmission } from "@solidjs/router";

const envio = useSubmission(addTodo);
// Muestra el fallo y ofrece reintentar sin tocar la lista real
<Show when={envio.error}>
  <p role="alert">No se pudo guardar. Reintenta.</p>
</Show>
