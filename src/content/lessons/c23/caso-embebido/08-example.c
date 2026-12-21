typedef struct { volatile uint32_t MODER, OTYPER, OSPEEDR, PUPDR, IDR, ODR; } GPIO_t;
#define GPIOA ((GPIO_t *)0x48000000UL)

static volatile uint32_t ticks;              /* la modifica una interrupcion */
void SysTick_Handler(void) { ticks++; }

int main(void)
{
    GPIOA->MODER |= (1U << 10);              /* pin 5 como salida */
    for (;;) {
        uint32_t ahora = ticks;              /* lectura obligatoria cada vuelta */
        if (ahora % 500 == 0) GPIOA->ODR ^= (1U << 5);
        __asm__ volatile ("wfi");            /* duerme hasta la proxima IRQ */
    }
}
