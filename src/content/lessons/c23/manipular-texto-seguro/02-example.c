char d[8];

strncpy(d, "hola", sizeof d);
/* Trampa 1: RELLENA el resto con ceros -> escribe los 8 bytes siempre */

strncpy(d, "una cadena larga", sizeof d);
/* Trampa 2: NO termina el destino -> d queda sin '\0' */
