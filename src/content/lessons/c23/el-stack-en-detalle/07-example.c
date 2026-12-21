static char pila_senal[SIGSTKSZ];
stack_t s = { .ss_sp = pila_senal, .ss_size = sizeof pila_senal, .ss_flags = 0 };
sigaltstack(&s, NULL);
/* y el manejador se instala con SA_ONSTACK */
