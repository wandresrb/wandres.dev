// shim.h  — lo que las macros del fabricante no dejan cruzar
static inline uint32_t leer_reg(uintptr_t d) { return *(volatile uint32_t *)d; }
static inline void escribir_reg(uintptr_t d, uint32_t v) { *(volatile uint32_t *)d = v; }
static inline void irq_off(void) { __asm volatile ("cpsid i" ::: "memory"); }
static inline void irq_on(void)  { __asm volatile ("cpsie i" ::: "memory"); }
