// El estado de partida, identico en las dos replicas.
const inicial = { X: "raiz", Y: "raiz" };

// A comprueba y escribe. Contra SU estado la comprobacion pasa.
const enA = { ...inicial, X: "Y" }; // valido: Y no desciende de X

// B comprueba y escribe. Contra SU estado la comprobacion tambien pasa.
const enB = { ...inicial, Y: "X" }; // valido: X no desciende de Y

// La fusion clave a clave: ninguna clave esta en disputa.
const fusion = { X: "Y", Y: "X" };
// alcanzaLaRaiz(fusion, "X") -> false
// alcanzaLaRaiz(fusion, "Y") -> false
