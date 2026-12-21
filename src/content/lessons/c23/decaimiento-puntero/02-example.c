int v[10];

int  *p     = v;    /* v decae: puntero al primer elemento, tipo int*      */
int (*fp)[10] = &v; /* &v NO decae: puntero al array entero, tipo int(*)[10] */

sizeof(v);          /* 40 con int de 4 bytes: el array completo */
sizeof(p);          /* 8: el tamano de un puntero, no del array  */

v + 1;              /* avanza 4 bytes: un int  */
&v + 1;             /* avanza 40 bytes: un array de 10 int */
