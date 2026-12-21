<Switch>
  <Match when={vista() === "mapa"}>
    <Mapa />  {/* si vista() pasa a "lista", Mapa se DESTRUYE por completo */}
  </Match>
  <Match when={vista() === "lista"}>
    <Lista />
  </Match>
</Switch>
