// Probabilidad de que una sesion contenga al menos una peticion lenta
// suponiendo independencia y una tasa p de peticiones lentas
const alMenosUnaLenta = (p, peticiones) => 1 - (1 - p) ** peticiones;

alMenosUnaLenta(0.01, 20);   // una sesion corta: mas o menos una de cinco
alMenosUnaLenta(0.01, 200);  // una sesion de trabajo: casi con certeza
