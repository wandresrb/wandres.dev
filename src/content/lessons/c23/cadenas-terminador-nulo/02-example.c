char saludo[] = "Hola";
/* en memoria: 'H' 'o' 'l' 'a' '\0'  ->  5 bytes, longitud 4 */

sizeof saludo;      /* 5: el array completo, con el terminador */
strlen(saludo);     /* 4: caracteres hasta el cero, sin contarlo */
