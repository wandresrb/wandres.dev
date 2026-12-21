if (import.meta.hot) {
  // recupera el estado que viene de la version anterior
  const previo = import.meta.hot.data.contador ?? 0;
  let contador = previo;

  const timer = setInterval(() => { contador++; }, 1000);

  import.meta.hot.dispose((data) => {
    clearInterval(timer);        // limpia el efecto viejo
    data.contador = contador;    // guarda el estado para la nueva version
  });
}
