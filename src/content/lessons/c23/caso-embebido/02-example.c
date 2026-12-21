#include <stdint.h>

extern uint32_t _estack;          /* simbolo definido por el enlazador */
void Reset_Handler(void);
void Default_Handler(void) { for (;;) { } }   /* atrapa lo no manejado */

/* Alias debiles: cualquier definicion fuerte del proyecto los sustituye */
void NMI_Handler(void)       __attribute__((weak, alias("Default_Handler")));
void HardFault_Handler(void) __attribute__((weak, alias("Default_Handler")));
void SysTick_Handler(void)   __attribute__((weak, alias("Default_Handler")));

__attribute__((section(".isr_vector"), used))
void (* const tabla_vectores[])(void) = {
    (void (*)(void))&_estack,     /* 0: pila inicial */
    Reset_Handler,                /* 1: reset */
    NMI_Handler, HardFault_Handler,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, /* reservados, SVCall, PendSV */
    SysTick_Handler,              /* 15 */
};
