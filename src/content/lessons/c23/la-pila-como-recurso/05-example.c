static char pila_senal[SIGSTKSZ];
stack_t ss = { .ss_sp = pila_senal, .ss_size = sizeof pila_senal };
sigaltstack(&ss, nullptr);
// y registrar el manejador de SIGSEGV con SA_ONSTACK
