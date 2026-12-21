extern uint32_t _sidata[], _sdata[], _edata[], _sbss[], _ebss[];
int main(void);
void SystemInit(void);

__attribute__((optimize("no-tree-loop-distribute-patterns")))
void Reset_Handler(void)
{
    const uint32_t *src = _sidata;                /* 1. flash hacia RAM */
    for (uint32_t *dst = _sdata; dst != _edata; ) *dst++ = *src++;

    for (uint32_t *b = _sbss; b != _ebss; ) *b++ = 0;   /* 2. cero en bss */

    SystemInit();     /* 3. solo ahora es legal usar variables globales */
    main();
    for (;;) { }      /* main no debe retornar; si lo hace, atrápalo */
}
