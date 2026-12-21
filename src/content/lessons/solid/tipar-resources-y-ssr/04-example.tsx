<Show when={usuario()}>
  {(u) => <Perfil datos={u()} />}
  {/* aqui u() es Usuario, sin undefined: Show ya lo estrecho */}
</Show>
