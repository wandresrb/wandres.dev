// lo que el plugin inyecta, simplificado, alrededor de tu componente
import { performReactRefresh } from "virtual:react-refresh";

function Contador() { /* tu componente */ }

// registro con id estable para que el runtime encuentre la instancia
$RefreshReg$(Contador, "Contador");

if (import.meta.hot) {
  import.meta.hot.accept((nuevo) => {
    // no re-renderiza a mano: delega en el runtime de react-refresh
    performReactRefresh();
  });
}
