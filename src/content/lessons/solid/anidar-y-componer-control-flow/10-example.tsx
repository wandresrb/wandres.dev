// antes: la rama entierra la estructura del Switch bajo detalle visual
<Switch>
  <Match when={estado() === "error"}>
    <div class="error"><Icono /><p>{mensaje()}</p><button>reintentar</button></div>
  </Match>
</Switch>

// despues: el Switch se lee como un indice de estados nombrados
<Switch>
  <Match when={estado() === "error"}><VistaError mensaje={mensaje()} /></Match>
</Switch>
