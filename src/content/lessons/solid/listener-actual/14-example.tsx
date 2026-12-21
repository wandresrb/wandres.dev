createEffect(() => {
  const id = usuarioId();          // SI: Listener = este efecto, suscribe
  setTimeout(() => {
    console.log(pagina());         // NO: el timeout corre despues,
  }, 1000);                        //     cuando Listener ya volvio a null
});
