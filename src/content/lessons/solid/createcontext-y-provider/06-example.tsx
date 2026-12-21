// Default con sentido: un logger que no hace nada.
// Sin Provider el componente funciona; con Provider, se inyecta el real.
const LogContext = createContext({ log: (_: string) => {} });

// Sin default: la ausencia de Provider sera un error, no un silencio.
const SesionContext = createContext<Sesion>(); // Sesion | undefined
