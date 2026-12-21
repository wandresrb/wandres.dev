const [callback, setCallback] = createSignal(() => "hola");

setCallback(otraFuncion);        // MAL: ejecuta otraFuncion(valorPrevio)
setCallback(() => otraFuncion);  // BIEN: el actualizador DEVUELVE la funcion
