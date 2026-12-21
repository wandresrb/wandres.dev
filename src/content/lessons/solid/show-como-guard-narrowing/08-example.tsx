<Show when={usuario()} fallback={<Login />}>
  {(usuario) => (
    <Show when={usuario().perfil} fallback={<CompletarPerfil />}>
      {(perfil) => <Cabecera avatar={perfil().avatar} />}
    </Show>
  )}
</Show>
