void *p = malloc(16);
*p;              // ERROR: no se puede desreferenciar un tipo incompleto
p + 1;           // ERROR en C estandar: no hay aritmetica sobre void
sizeof(void);    // ERROR: void no tiene tamano
