function trabajoManual(store: EventTarget) {
  const manejar = () => actualizar();
  store.addEventListener("cambio", manejar);
  try {
    // ...usa la suscripción durante este bloque...
  } finally {
    store.removeEventListener("cambio", manejar); // hay que recordar ESTO, siempre
  }
}
