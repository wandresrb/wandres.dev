char d[8];

strcpy(d, "una cadena mucho mas larga");  /* 1. Escritura fuera de limites */

char sin_cero[4] = {'a','b','c','d'};
strlen(sin_cero);                          /* 2. Lectura fuera de limites   */

char *p = malloc(8);
strncpy(p, origen, 8);                     /* 3. Truncado sin terminador    */
printf(p);                                 /* 4. Cadena de formato ajena    */
