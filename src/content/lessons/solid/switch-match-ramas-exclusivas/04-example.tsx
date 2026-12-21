// el orden importa: una condicion general arriba TAPA a las especificas
<Switch>
  <Match when={n() >= 0}><p>no negativo</p></Match>
  <Match when={n() === 0}><p>cero</p></Match>  {/* inalcanzable */}
</Switch>
