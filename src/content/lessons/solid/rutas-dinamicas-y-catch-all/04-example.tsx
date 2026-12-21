// src/routes/docs/[...ruta].tsx  ->  captura /docs/lo/que/sea
import { useParams } from "@solidjs/router";

export default function Docs() {
  const params = useParams();
  // /docs/guia/router  ->  params.ruta === "guia/router"
  const partes = () => params.ruta.split("/");
  return <article>Profundidad: {partes().length}</article>;
}
