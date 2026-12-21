import { getOwner, runWithOwner, onCleanup } from "solid-js";

function ConTimeout() {
  const owner = getOwner();              // captura el nodo de ownership actual
  setTimeout(() => {
    runWithOwner(owner, () => {          // reengancha al arbol de propiedad
      const id = setInterval(tick, 1000);
      onCleanup(() => clearInterval(id)); // ahora SI se ata al dueno correcto
    });
  }, 500);
}
