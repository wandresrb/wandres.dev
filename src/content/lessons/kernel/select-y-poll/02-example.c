/* select: reconstruir el conjunto en CADA iteracion */
fd_set rset;
struct timeval tv;
int maxfd = calcular_max(conns);

for (;;) {
	FD_ZERO(&rset);
	for (int i = 0; i < nconns; i++)
		FD_SET(conns[i].fd, &rset);   /* el kernel destruye el conjunto: hay que rehacerlo */

	tv.tv_sec = 1; tv.tv_usec = 0;    /* Linux tambien reescribe tv: hay que resetearlo */

	int listos = select(maxfd + 1, &rset, NULL, NULL, &tv);
	if (listos < 0) { if (errno == EINTR) continue; break; }

	for (int i = 0; i < nconns; i++)
		if (FD_ISSET(conns[i].fd, &rset))   /* recorrer TODOS para hallar los pocos listos */
			atender(&conns[i]);
}
