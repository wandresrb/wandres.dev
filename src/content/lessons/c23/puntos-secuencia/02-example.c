int i = 0, a[10];

i = i++;             /* UB: dos efectos laterales sobre i, no secuenciados */
i = ++i + 1;         /* UB: igual, la asignacion y el incremento compiten  */
a[i] = i++;          /* UB: el efecto sobre i no esta secuenciado respecto
                        al calculo del valor de i que indexa a             */
i = i++ + ++i;       /* UB clasico de examen, y triplemente mal            */
printf("%d %d", i++, i++);   /* UB: dos efectos sobre i entre argumentos   */
f(i, i++);           /* UB: el argumento que lee i no esta secuenciado
                        respecto al que lo modifica                        */
