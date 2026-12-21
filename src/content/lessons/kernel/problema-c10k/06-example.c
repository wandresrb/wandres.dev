/* ANTIPATRON: sondeo activo, quema un nucleo entero para nada */
for (;;) {
	ssize_t n = read(cfd, buf, sizeof(buf));
	if (n < 0 && errno == EAGAIN)
		continue;   /* gira sin dormir jamas: 100% de un nucleo */
	/* ... */
}
