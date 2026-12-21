import { createAsync } from "@solidjs/router";

function Perfil(props: { id: number }) {
  // se lee llamandolo, como un signal
  const usuario = createAsync(() => getUsuario(props.id));

  return (
    <Suspense fallback={<Spinner />}>
      <h1>{usuario().nombre}</h1>
    </Suspense>
  );
}
