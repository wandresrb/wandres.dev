#include <limits.h>
#include <stdint.h>

typedef unsigned _BitInt(24) rgb_t;   // 24 bits justos, ni uno más
typedef _BitInt(12)          adc_t;   // muestra de un conversor de 12 bits

rgb_t color = 0xC0FFEEuwb;
adc_t muestra = -2048wb;              // el mínimo exacto de 12 bits con signo
