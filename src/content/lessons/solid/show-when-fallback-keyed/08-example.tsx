// sin keyed: el subarbol persiste; solo los bindings finos se actualizan
<Show when={usuario()} fallback={<Anonimo />}>
  <Perfil />
</Show>

// con keyed: cada usuario nuevo destruye y reconstruye Perfil
<Show when={usuario()} keyed fallback={<Anonimo />}>
  {(u) => <Perfil id={u.id} />}
</Show>
