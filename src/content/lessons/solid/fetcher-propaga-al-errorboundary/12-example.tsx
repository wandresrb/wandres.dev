<Switch fallback={<Vista datos={usuario.latest} />}>
  <Match when={usuario.loading}><Spinner /></Match>
  <Match when={usuario.error}><Aviso err={usuario.error} /></Match>
</Switch>
