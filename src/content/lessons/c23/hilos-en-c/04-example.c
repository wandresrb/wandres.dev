/* C11: el punto de entrada devuelve int y recibe void * */
int trabajador(void *arg);
thrd_t h;
thrd_create(&h, trabajador, &datos);

/* POSIX: el punto de entrada devuelve void * y recibe void * */
void *trabajador_posix(void *arg);
pthread_t p;
pthread_create(&p, nullptr, trabajador_posix, &datos);
