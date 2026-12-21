// datos antes:  [A, B, C, D]   -> cuatro barras
// datos despues:[A, C, D]      -> se borra B

// Sin clave: el nodo de B pasa a representar a C,
//            el de C a D, y el de D se va al exit.
// Con clave:  el nodo de B se va al exit,
//            los de C y D no se tocan.
