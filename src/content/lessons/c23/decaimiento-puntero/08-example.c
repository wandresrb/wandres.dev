/* 1) La convencion universal: puntero mas longitud, siempre juntos */
size_t suma(const int *arr, size_t n);

/* 2) Puntero al array: el tipo lleva la extension consigo */
void procesa(int (*bloque)[64]);   /* exige exactamente 64 elementos */

/* 3) Envolver en struct: el array viaja por valor con su tamano */
struct buffer { size_t len; unsigned char datos[256]; };
void consume(struct buffer *b);    /* b->len siempre acompana a b->datos */
