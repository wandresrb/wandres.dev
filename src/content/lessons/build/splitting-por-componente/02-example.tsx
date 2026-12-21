import { lazy, Suspense, useState } from "react";

// A nivel de modulo: el chunk solo baja cuando el Editor se monta
const Editor = lazy(() => import("./Editor"));

function Pagina() {
  const [abierto, setAbierto] = useState(false);
  return (
    <>
      <button onClick={() => setAbierto(true)}>Abrir editor</button>
      {abierto && (
        <Suspense fallback={<Esqueleto alto={480} />}>
          <Editor />
        </Suspense>
      )}
    </>
  );
}
