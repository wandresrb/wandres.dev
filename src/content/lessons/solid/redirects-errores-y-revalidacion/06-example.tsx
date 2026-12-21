import { Show } from "solid-js";
import { useSubmission } from "@solidjs/router";

function FormLogin() {
  const envio = useSubmission(iniciarSesion);
  return (
    <form action={iniciarSesion} method="post">
      <input name="email" type="email" required />
      <input name="clave" type="password" required />

      <Show when={envio.result?.error}>
        {(msg) => <p role="alert">{msg()}</p>}
      </Show>

      <button type="submit" disabled={envio.pending}>Entrar</button>
    </form>
  );
}
