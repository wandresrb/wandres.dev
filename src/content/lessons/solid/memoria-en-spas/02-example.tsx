import { createRoot, onCleanup } from "solid-js";

// FUGA: cada visita abre una raiz que nadie dispone.
function alEntrarEnVista() {
  createRoot(() => {
    /* efectos, sondeos, suscripciones... vivos para siempre */
  });
}

// CORRECTO: la raiz muere con el owner de la vista.
function alEntrarEnVista_ok() {
  const dispose = createRoot((d) => {
    /* ...misma reactividad... */
    return d;
  });
  onCleanup(dispose); // atada al desmontaje de la vista
}
