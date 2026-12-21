function Ficha() {
  const [usuario] = createResource(id, traerUsuario);
  return (
    <Switch fallback={<Perfil datos={usuario()!} />}>
      <Match when={usuario.loading}>
        <Spinner />
      </Match>
      <Match when={usuario.error}>
        <Aviso mensaje="No se pudo cargar" detalle={usuario.error} />
      </Match>
    </Switch>
  );
}
