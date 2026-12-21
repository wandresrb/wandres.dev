const A = crear();
const B = crear();

anadir(A, "informe");
let sincronizado = mezclar(B, A);      // B ya conoce el alta
retirar(sincronizado, "informe");      // B lo retira

const final = mezclar(A, sincronizado);
contiene(final, "informe");            // false: la baja viaja y persiste
mezclar(final, A).altas.size;          // 1: el almacen nunca encoge
