typedef char *Cadena;

const Cadena a = "hola";   /* esto es 'char * const a': puntero constante
                              a caracteres MUTABLES */
const char  *b = "hola";   /* esto si es lo que casi siempre querias */

a[0] = 'H';    /* compila: los caracteres no son const */
