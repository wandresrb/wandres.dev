import { unwrap } from "solid-js/store";

const state = createMutable({ contador: 0, config: { zoom: 1 } });

// MAL: captura el valor una vez, sin reactividad
const { contador } = state;

// BIEN: lee la propiedad en el punto de uso, dentro del ambito reactivo
createEffect(() => console.log(state.contador));

// unwrap devuelve el objeto crudo, fuera del proxy: util para interop,
// peligroso para escribir, porque mutar lo desenvuelto NO notifica
const crudo = unwrap(state);
crudo.contador = 99; // cambia el dato, pero nadie se entera
