/* modelo clasico: un hilo bloqueado por cada conexion */
for (;;) {
	int cfd = accept(lfd, NULL, NULL);   /* bloquea hasta que llega un cliente */
	if (cfd < 0)
		continue;
	pthread_create(&t, NULL, atender, arg_con(cfd));  /* un hilo mas */
}

static void *atender(void *arg)
{
	int cfd = fd_de(arg);
	char buf[4096];

	for (;;) {
		ssize_t n = read(cfd, buf, sizeof(buf));  /* el hilo existe solo para dormir aqui */
		if (n <= 0)
			break;
		procesar(buf, n);
	}
	close(cfd);
	return NULL;
}
