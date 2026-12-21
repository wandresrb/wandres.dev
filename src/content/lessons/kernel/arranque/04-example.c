// init/main.c (muy simplificado)
void start_kernel(void) {
    setup_arch(&command_line);
    mm_init();              // gestión de memoria
    sched_init();           // planificador
    time_init();            // temporizadores
    // … decenas de inicializaciones …
    rest_init();            // arranca el primer hilo, que ejecutará init
}
