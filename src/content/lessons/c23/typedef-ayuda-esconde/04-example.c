int (*op)(int, int);              /* 'op' es un puntero a funcion */
typedef int (*Operacion)(int, int);  /* 'Operacion' nombra ese tipo */

char *cadenas[10];                /* 'cadenas' es un array de 10 punteros */
typedef char *Tabla[10];          /* 'Tabla' nombra ese tipo */
