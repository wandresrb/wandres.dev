import { createResource, createSignal, Suspense } from "solid-js";

const [id, setId] = createSignal(1);
const [usuario] = createResource(id, obtenerUsuario);

function Perfil() {
  return (
    <Suspense fallback={<Cargando />}>
      <Ficha datos={usuario()} />
    </Suspense>
  );
}

// En algún manejador de evento:
setId(2); // usuario vuelve a pending -> Suspense DESMONTA Ficha -> parpadeo
