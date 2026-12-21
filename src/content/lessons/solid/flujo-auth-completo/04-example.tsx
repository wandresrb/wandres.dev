// src/routes/login.tsx
import { useSubmission } from "@solidjs/router";
import { Show } from "solid-js";
import { loginAction } from "~/lib/auth";

export default function Login() {
  const enviando = useSubmission(loginAction);
  return (
    <form action={loginAction} method="post">
      <input name="email" type="email" required />
      <input name="password" type="password" required />
      <button disabled={enviando.pending}>Entrar</button>
      <Show when={enviando.result instanceof Error}>
        <p role="alert">{(enviando.result as Error).message}</p>
      </Show>
    </form>
  );
}
