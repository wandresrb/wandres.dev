// entry-client.tsx: una razon legitima, preparar el navegador antes de montar
import { mount, StartClient } from "@solidjs/start/client";

registrarServiceWorker();          // solo tiene sentido en el navegador
mount(() => <StartClient />, document.getElementById("app")!);
