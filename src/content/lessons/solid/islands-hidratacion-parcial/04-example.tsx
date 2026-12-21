import { clientOnly } from "@solidjs/start";
import { NoHydration } from "solid-js/web";

// Una isla: solo este componente se hidrata en el cliente.
const Buscador = clientOnly(() => import("~/islas/Buscador"));

export default function Portada() {
  return (
    <main>
      <NoHydration>
        <ArticuloLargo /> {/* HTML estatico, sin JS */}
      </NoHydration>
      <Buscador /> {/* isla interactiva */}
    </main>
  );
}
