#include <stdint.h>

int32_t       exacto;   // exactamente 32 bits, complemento a dos, sin relleno
int_least32_t minimo;   // el más pequeño que tenga AL MENOS 32 bits
int_fast32_t  rapido;   // el más rápido que tenga al menos 32 bits
intmax_t      maximo;   // el entero con signo más ancho de la plataforma
intptr_t      comopunt; // entero capaz de guardar un void* de ida y vuelta
