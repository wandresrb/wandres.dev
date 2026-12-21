// dos lecturas de usuario(), y una asercion no-nula fragil
<Show when={usuario()}>
  <Perfil nombre={usuario()!.nombre} />
</Show>
