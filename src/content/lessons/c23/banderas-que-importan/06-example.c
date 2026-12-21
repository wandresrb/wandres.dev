void copiar(char *dst, const char *src, size_t n);

int  len = strlen(cadena);      /* size_t truncado a int */
char c   = 300;                 /* desbordamiento definido por implementacion */
copiar(dst, src, len - 1);      /* si len vale 0, n se vuelve enorme */
