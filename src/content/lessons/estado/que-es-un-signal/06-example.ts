const [contar, ponerContar] = signal(0);

activo = () => console.log("el conteo vale", contar());  // este efecto lee
contar();          // al leer aqui, el efecto queda registrado
activo = null;

ponerContar(1);    // escribir dispara al efecto: imprime "el conteo vale 1"
ponerContar(1);    // mismo valor: Object.is lo corta, no imprime nada
