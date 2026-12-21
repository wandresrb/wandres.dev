export const ESPANOL = (
  "agua aire ala alma alto amar amigo amor ancho animal ano arbol arena arma arte " +
  "barco barra barrio base bajo beber bien blanco boca bola bosque botella brazo " +
  "cabeza caballo cable cada cafe caja calle calor cama camino campo cana canto " +
  "cara carne carta casa casas caso castillo causa cena centro cerca cerro cielo " +
  "ciudad claro clase cobre coche cola color comer como conejo contar corazon corte " +
  "cosa costa crecer cuadro cuarto cuerpo dar decir dedo dentro dia diente dinero " +
  "dolor domingo donde dulce duro edad enero entrada entrar escala escuela espejo " +
  "estrella familia favor fiesta fin flor forma frio fruta fuego fuerte gato gente " +
  "gloria gota grande grano gris grupo guerra hablar hacer hambre hermano hielo hierba " +
  "hijo hoja hombre hora hueso idea igual iglesia inicio interior invierno isla " +
  "jardin joven juego jugar junto lado lago lana largo leche lengua leon letra " +
  "libre libro limon linea lista llama llave lluvia loma luna luz madre maestro " +
  "maiz mano manzana mar marca martes masa mesa miedo mirar monte mujer mundo " +
  "nada nariz negro nieve noche nombre norte nube nuevo nunca ocho oido ojo olla " +
  "onda oro oso otro padre pais pajaro palabra pan papel parte pasar paso pata " +
  "pelo pera perro pesca piedra pierna pino plata playa plaza pluma poco poder " +
  "poner prado precio pregunta prensa primo pronto puente puerta pueblo punto " +
  "queso rama rana rato raton razon reina reloj rey rico rio risa roca rojo ropa " +
  "rosa rueda sal sala salsa saltar salud sangre santo seco seda semana sentir " +
  "silla sol solar sombra sonar sopa subir suelo sueno tarde taza techo tela " +
  "tiempo tierra tigre tinta toro torre trabajo trigo tronco uva vaca valle vaso " +
  "vela verde vida viejo viento vino volar voz zapato zorro"
).split(" ");

const CONSONANTES = "bcdfghjklmnprstvwxyz";
const VOCALES = "aeiou";

export const SILABAS = [...CONSONANTES].flatMap((c) =>
  [...VOCALES].map((v) => c + v),
);

export function palabraDe(i: number, silabas: number) {
  let out = "";
  let resto = i;
  for (let k = 0; k < silabas; k++) {
    out = SILABAS[resto % 100]! + out;
    resto = Math.floor(resto / 100);
  }
  return out;
}

export const MILLON = 1_000_000;
