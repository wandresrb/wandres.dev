createEffect(() => {          // Listener: null -> efecto
  a();                        // se suscribe el EFECTO a la senal a
  const m = createMemo(() => {
    // al correr este cuerpo, Listener: efecto -> memo (con el efecto guardado)
    return b();               // se suscribe el MEMO a b, no el efecto
  });                         // al salir del memo, Listener vuelve a ser el efecto
  m();                        // el efecto se suscribe a m
});                           // al salir del efecto, Listener vuelve a null
