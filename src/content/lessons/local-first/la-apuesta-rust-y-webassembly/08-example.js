// Lo caro no es operar; es materializar el documento entero en JS
const delta = texto.toDelta();     // copia toda la representacion rica
const plano = texto.toString();    // copia el texto entero
const trozo = texto.slice(0, 200); // copia solo lo que se va a pintar
