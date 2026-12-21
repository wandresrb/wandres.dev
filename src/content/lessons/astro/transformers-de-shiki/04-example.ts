const config = cargar();
const puerto = 8080;        // [!code highlight]
config.legacyPort = 80;     // [!code --]
config.port = puerto;       // [!code ++]
arrancar(config);
