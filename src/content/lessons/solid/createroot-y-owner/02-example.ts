// AVISA: computacion creada fuera de una raiz, nunca se dispondra
import { createSignal, createEffect } from "solid-js";

const [usuario, setUsuario] = createSignal<string | null>(null);

createEffect(() => {
  localStorage.setItem("usuario", usuario() ?? "");
});
