#include <stdalign.h>

/* Mal: los ocho contadores caben en una linea. Ocho hilos escribiendo
   provocan invalidaciones cruzadas continuas. */
static uint64_t cuenta_mala[8];

/* Bien: cada contador ocupa su propia linea. Se desperdicia memoria
   a proposito, y es la compra mas rentable del programa. */
struct alignas(64) contador { uint64_t v; };
static struct contador cuenta[8];
