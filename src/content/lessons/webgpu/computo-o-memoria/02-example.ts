const escala = 0.5;                 // la mitad de lado = un cuarto de pixeles
lienzo.width  = Math.floor(anchoBase * devicePixelRatio * escala);
lienzo.height = Math.floor(altoBase  * devicePixelRatio * escala);
// Recrea los render targets intermedios con el mismo factor.
