/* poll: sin limite de 1024, pero aun pasas y recorres el array entero */
struct pollfd fds[MAX];
for (int i = 0; i < nconns; i++) {
	fds[i].fd     = conns[i].fd;
	fds[i].events = POLLIN;
	fds[i].revents = 0;
}

int listos = poll(fds, nconns, 1000);   /* timeout en milisegundos, no lo reescribe */
if (listos > 0)
	for (int i = 0; i < nconns; i++)
		if (fds[i].revents & POLLIN)       /* de nuevo, recorrer los N para hallar los listos */
			atender(&conns[i]);
