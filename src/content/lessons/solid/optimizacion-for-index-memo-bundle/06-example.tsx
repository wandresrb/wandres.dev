// Crudo: al alternar la condicion se recrean nodos en cada cambio
<div>{estaLogueado() ? <Panel /> : <Login />}</div>

// Idiomatico: Show gestiona la rama y no reconstruye de mas
<Show when={estaLogueado()} fallback={<Login />}>
  <Panel />
</Show>
