pthread_attr_t at;
pthread_attr_init(&at);
pthread_attr_setstacksize(&at, 256 * 1024);   // presupuesto explicito por hilo
pthread_attr_setguardsize(&at, 4096);         // pagina centinela al final
pthread_create(&hilo, &at, trabajo, nullptr);
