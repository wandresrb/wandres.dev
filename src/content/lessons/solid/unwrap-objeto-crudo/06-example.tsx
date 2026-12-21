import { unwrap } from "solid-js/store";

// Pasar a una lib que dibuja a partir de datos planos
grafico.render(unwrap(state.serie));

// Comparar el estado actual con una instantánea guardada
const antes = unwrap(state);
// ... pasa el tiempo, hay escrituras ...
const cambio = unwrap(state) !== antes; // referencia estable para comparar
