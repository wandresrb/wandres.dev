#include <stdint.h>

// Enfoque disciplinado: acceso de anchura conocida mas mascaras.
#define UART_HABILITADO   (1u << 0)
#define UART_PARIDAD_POS  1
#define UART_PARIDAD_MASC (0x3u << UART_PARIDAD_POS)

static inline uint32_t uart_paridad(uint32_t reg) {
    return (reg & UART_PARIDAD_MASC) >> UART_PARIDAD_POS;
}

static inline uint32_t uart_con_paridad(uint32_t reg, uint32_t v) {
    return (reg & ~UART_PARIDAD_MASC) | ((v << UART_PARIDAD_POS) & UART_PARIDAD_MASC);
}
