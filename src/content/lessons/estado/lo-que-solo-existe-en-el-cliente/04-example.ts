// Valor neutro en el primer render, correccion suscrita despues
const anchoNeutro = 1024

const ancho = useSyncExternalStore(
  suscribirAResize,            // alta y baja del listener
  () => window.innerWidth,     // instantanea real en el cliente
  () => anchoNeutro,           // instantanea en el servidor
)
