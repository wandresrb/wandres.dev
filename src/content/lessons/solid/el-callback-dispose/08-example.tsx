import { createRoot, onCleanup } from "solid-js";

function montarWidgetReactivo() {
  // Dentro de un componente: hay un owner activo alrededor.
  const dispose = createRoot((d) => {
    // ...efectos y memos del widget...
    return d;
  });

  // Ata la vida de la raiz manual al owner de este componente:
  onCleanup(dispose);
}
