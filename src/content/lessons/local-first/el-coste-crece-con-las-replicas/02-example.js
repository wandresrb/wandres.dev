function tamanoBytes(g) {
  return new TextEncoder().encode(JSON.stringify(g)).length;
}

let g = crear();
for (let i = 0; i < 1_000_000; i++) g = incrementar(g, "ana");
tamanoBytes(g); // 15 bytes: un millon de operaciones no ocupan nada

let ancho = crear();
for (let i = 0; i < 1000; i++) ancho = incrementar(ancho, crypto.randomUUID());
tamanoBytes(ancho); // unos 41 000 bytes: mil replicas, un solo incremento cada una
