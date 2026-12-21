import { Show, For } from "solid-js";
import { useSubmissions } from "@solidjs/router";

function BarraDeEstado() {
  const envios = useSubmissions(crearNota);
  const enVuelo = () => envios.filter((e) => e.pending).length;
  return (
    <Show when={envios.pending}>
      <p aria-live="polite">Guardando {enVuelo()} nota(s)…</p>
    </Show>
  );
}
