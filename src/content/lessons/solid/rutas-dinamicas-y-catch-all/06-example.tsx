// src/routes/[...404].tsx  ->  atrapa cualquier url no reclamada
import { HttpStatusCode } from "@solidjs/start";

export default function NoEncontrado() {
  return (
    <main>
      <HttpStatusCode code={404} />
      <h1>Página no encontrada</h1>
    </main>
  );
}
