<Show when={usuario()} keyed fallback={<p>anonimo</p>}>
  {(u) => <Perfil id={u.id} />}
</Show>
