import type { JSX } from "solid-js";

function Campo(props: {
  ref?: HTMLInputElement | ((el: HTMLInputElement) => void);
  placeholder?: string;
}) {
  // Reenvio directo: Solid maneja tanto la forma de variable como la de callback.
  return <input ref={props.ref} placeholder={props.placeholder} />;
}

// Uso: el padre captura el input interno como si fuera propio.
function Formulario() {
  let campo!: HTMLInputElement;
  onMount(() => campo.focus());
  return <Campo ref={campo} placeholder="correo" />;
}
