<Switch fallback={<Anonimo />}>
  <Match when={sesion()}>
    {(s) => <Perfil usuario={s().nombre} />}   {/* s es accesor, ya no-nulo */}
  </Match>
  <Match when={invitado()}><Bienvenida /></Match>
</Switch>
