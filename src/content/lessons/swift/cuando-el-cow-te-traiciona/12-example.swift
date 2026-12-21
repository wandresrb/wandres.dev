var fila = matriz[i]   // copia el struct de la fila: refcount 2
fila[j] = 7            // duplica los mil elementos
matriz[i] = fila       // y descarta el original
