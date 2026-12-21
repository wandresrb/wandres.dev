/* Lectura correcta de expresiones densas, por bloques */
*p++              /* sufijo antes que unario: es *(p++)      */
*p.campo          /* error: se lee *(p.campo); querias (*p).campo */
a + b << 2        /* aritmetica antes que desplazamiento: (a + b) << 2 */
a & b == c        /* igualdad antes que bits: a & (b == c)   */
x = y = 0         /* asignacion asociativa por la derecha    */
