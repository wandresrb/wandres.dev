// MAL: la barrera depende de los datos.
if (entrada[gid.x] > 0.0) {
  tile[li] = entrada[gid.x];
  workgroupBarrier();          // indefinido
}

// BIEN: la condicion decide que se escribe, no si se sincroniza.
var v = 0.0;
if (entrada[gid.x] > 0.0) { v = entrada[gid.x]; }
tile[li] = v;
workgroupBarrier();            // todas llegan siempre
