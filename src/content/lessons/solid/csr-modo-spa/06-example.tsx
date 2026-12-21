import { clientOnly } from "@solidjs/start";

// Este componente solo se renderiza en el cliente; el servidor lo omite.
const Mapa = clientOnly(() => import("~/components/Mapa"));

export default function Ruta() {
  return <Mapa lat={40.4} lon={-3.7} />;
}
