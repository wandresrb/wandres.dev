/* Reserva de un vector reflejado de n huecos.
   Un solo bloque, un solo puntero, cero relleno. */
size_t bytes = n * (sizeof(Value) + sizeof(char));
char *bloque = luaM_newvector(L, bytes, char);
Value *arr = (Value *)(bloque + n * sizeof(Value));  /* la juntura */

/* Con arr situado ahi: */
Value  v = arr[-idx - 1];          /* valor del hueco idx */
char   e = ((char *)arr)[idx];     /* etiqueta del hueco idx */
