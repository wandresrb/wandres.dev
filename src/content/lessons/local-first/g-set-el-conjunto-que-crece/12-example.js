const A = crear(["x"]);
const B = crear(["x"]);

A.elementos.delete("x");              // A cree que x ya no esta
const fusion = mezclar(A, B);         // B nunca se entero del borrado
fusion.elementos.has("x");            // true: x ha vuelto

precede(B, A);                        // false: A ya no domina lo que sabia
