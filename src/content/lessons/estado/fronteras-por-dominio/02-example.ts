// por artefacto: un cambio de producto toca tres carpetas lejanas
// src/stores/carrito.ts   src/selectors/carrito.ts   src/actions/carrito.ts

// por dominio: el cambio queda contenido en una frontera
// src/dominios/carrito/estado.ts
// src/dominios/carrito/derivados.ts
// src/dominios/carrito/index.ts      <- la unica puerta de entrada
