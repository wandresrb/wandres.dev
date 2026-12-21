/* patron correcto de EPOLLET: drenar hasta EAGAIN en cada aviso */
for (;;) {
	ssize_t n = read(fd, buf, sizeof(buf));
	if (n > 0) {
		procesar(buf, n);
		continue;                 /* sigue leyendo: puede quedar mas del mismo flanco */
	}
	if (n < 0 && errno == EAGAIN)
		break;                    /* buffer vaciado: ahora si, espera el proximo flanco */
	if (n == 0) {                 /* EOF: el par cerro */
		cerrar(fd);
		break;
	}
	if (n < 0 && errno != EINTR) {
		cerrar(fd);               /* error real */
		break;
	}
}
