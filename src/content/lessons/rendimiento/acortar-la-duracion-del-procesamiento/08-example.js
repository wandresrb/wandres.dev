// MAL: se cede antes de cambiar nada. El primer pintado sigue conteniendo el resultado.
elemento.addEventListener('click', async () => {
  await ceder();
  hacerTodoElTrabajo();
});
