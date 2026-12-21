createEffect(() => {
  registrar(estado.evento); // esto SI suscribe: reaccionas a evento
  // Si leyeras estado.contador aqui para incrementarlo, el efecto
  // se suscribiria a si mismo: un bucle o re-ejecuciones de mas
  setEstado("contador", (c) => c + 1); // no lee, no se suscribe
});
