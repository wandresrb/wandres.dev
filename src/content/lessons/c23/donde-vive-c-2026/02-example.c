#include <stdint.h>

/* Registro de control de un periferico, mapeado en memoria */
#define GPIO_BASE   0x40020000u
#define GPIO_ODR    (*(volatile uint32_t *)(GPIO_BASE + 0x14))

void led_encender(unsigned pin)
{
    GPIO_ODR |= (1u << pin);   /* volatile: el compilador no puede eliminar ni reordenar */
}
