import { onCleanup } from "solid-js";
import type { Accessor } from "solid-js";

// Firma canonica: (elemento, accesor del valor).
function autofocus(el: HTMLInputElement, value: Accessor<boolean>) {
  if (value()) el.focus();
}

// Uso: el compilador emite autofocus(input, () => true).
<input use:autofocus={true} />;
