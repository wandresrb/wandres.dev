// el accesor entrega SIEMPRE el valor mas reciente sin recrear el subarbol
<Show when={sesion()} fallback={<Login />}>
  {(sesion) => (
    <header>
      Hola, {sesion().nombre}
      <Racha dias={sesion().rachaDias} />   {/* se refresca solo este binding */}
    </header>
  )}
</Show>
