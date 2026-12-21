// Lectura de una fuente externa con instantanea de servidor explicita
const ancho = useSyncExternalStore(
  suscribirse,                 // alta y baja del listener
  () => window.innerWidth,     // instantanea en el cliente
  () => 1024,                  // instantanea en el servidor: valor neutro
)
