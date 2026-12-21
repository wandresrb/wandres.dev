import { createResource, Suspense } from "solid-js";

function Perfil(props: { id: string }) {
  const [usuario] = createResource(() => props.id, cargarUsuario);
  return (
    <Suspense fallback={<p>Cargando perfil…</p>}>
      <h1>{usuario()?.nombre}</h1>
      <p>{usuario()?.bio}</p>
    </Suspense>
  );
}
