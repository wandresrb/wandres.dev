// slow type: JSR no puede resolver el retorno publico sin compilar todo
export function crear(config) { return { id: config.id, activo: true } }

// rapido: el tipo explicito hace la superficie legible y transpilable
export function crear(config: Config): Instancia { /* ... */ }
