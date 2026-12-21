// MAL
tile[li] = entrada[gid.x];
let vecino = tile[li ^ 1u];    // puede leer basura: nadie garantiza que
                               // la invocacion vecina ya haya escrito
// BIEN
tile[li] = entrada[gid.x];
workgroupBarrier();
let vecino = tile[li ^ 1u];
