createEffect(() => {
  const id = usuarioId();   // SI trackea: lectura sincrona
  fetch(`/api/${id}`).then(() => {
    console.log(pagina());  // NO trackea: el listener ya se fue
  });
});
