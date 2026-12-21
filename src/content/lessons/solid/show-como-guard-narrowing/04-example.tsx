// una lectura, tipo estrechado, sin exclamacion
<Show when={usuario()} fallback={<Login />}>
  {(usuario) => <Perfil nombre={usuario().nombre} />}
</Show>
