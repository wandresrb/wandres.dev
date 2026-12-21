// Antes del move:  el struct vive en 0x1000
//   dato    -> ocupa 0x1000..0x1004
//   puntero -> vale 0x1000   (correcto: apunta a dato)
//
// Despues del move: el struct vive en 0x2000
//   dato    -> ahora ocupa 0x2000..0x2004
//   puntero -> SIGUE valiendo 0x1000   (colgante: alli ya no hay nada suyo)
