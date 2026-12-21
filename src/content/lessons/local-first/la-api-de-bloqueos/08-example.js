// Un bloqueo retenido a proposito, sin ninguna intencion de soltarlo
navigator.locks.request('escritor-unico', async () => {
  await abrirLaBase();
  atenderPeticiones();
  await new Promise(() => {}); // nunca resuelve: el bloqueo se sostiene
});

// Si esta pestana muere de cualquier forma, el navegador libera.
// La siguiente de la cola entra sin que nadie detecte nada.
