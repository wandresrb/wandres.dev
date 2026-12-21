// vite.config.ts: ajustar el canal cuando el HMR corre tras un proxy
import { defineConfig } from "vite";

export default defineConfig({
  server: {
    hmr: {
      overlay: true,       // errores a pantalla completa sobre la app
      clientPort: 443,     // el puerto que ve el navegador, no el interno
      protocol: "wss",     // WebSocket seguro tras un proxy TLS
    },
  },
});
