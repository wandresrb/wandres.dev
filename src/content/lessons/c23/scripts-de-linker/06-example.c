extern char __data_inicio[], __data_fin[], __data_origen[];
extern char __bss_inicio[],  __bss_fin[];

void _reset(void) {
    // Copiar los datos inicializados desde flash hacia RAM
    for (char *d = __data_inicio, *s = __data_origen; d < __data_fin; )
        *d++ = *s++;

    // Poner a cero la region bss, que nadie almacena en flash
    for (char *b = __bss_inicio; b < __bss_fin; )
        *b++ = 0;

    extern int main(void);
    main();
    for (;;) { }
}
