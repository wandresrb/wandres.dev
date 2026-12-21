function Perfil() {
  const [perfil] = createResource(traerPerfil);
  return (
    <Show when={perfil()} fallback={<p>Cargando...</p>}>
      {(p) => <h1>{p().nombre}</h1>}
    </Show>
  );
}
