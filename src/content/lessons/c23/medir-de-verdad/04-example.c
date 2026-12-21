#include <stddef.h>

/* Impide que el compilador elimine el valor: se lo entrega a un asm
   vacio que finge consumirlo. No genera ninguna instruccion. */
static inline void consumir(void *p) {
    __asm__ volatile("" : : "r"(p) : "memory");
}

/* Impide que mueva codigo a traves de este punto o cachee memoria
   en registros: barrera para el compilador, no para la CPU. */
static inline void barrera(void) {
    __asm__ volatile("" : : : "memory");
}
