// Base tangente: la inversa de una matriz ortonormal es su traspuesta.
let tbn = mat3x3f(tangente, bitangente, normal);
let vistaEnTangente = transpose(tbn) * vistaEnMundo;
