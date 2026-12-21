// uso correcto: sincronizar estado reactivo con un mundo NO reactivo
createEffect(() => {
  localStorage.setItem("tema", tema()); // el destino no es un signal
});
