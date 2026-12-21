<For each={jugadores()}>
  {(jugador, posicion) => (
    <li classList={{ lider: posicion() === 0 }}>
      #{posicion() + 1} — {jugador.nombre}
    </li>
  )}
</For>
