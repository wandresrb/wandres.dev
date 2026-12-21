/* bucle de eventos completo: el esqueleto de todo servidor epoll */
struct epoll_event eventos[MAX_EVENTOS];

for (;;) {
	int n = epoll_wait(epfd, eventos, MAX_EVENTOS, -1);  /* solo devuelve los listos */

	for (int i = 0; i < n; i++) {
		struct conn *c = eventos[i].data.ptr;    /* tu objeto, sin busqueda */

		if (c->fd == lfd) {
			/* nueva conexion: accept no bloqueante y alta en el conjunto */
			int cfd = accept4(lfd, NULL, NULL, SOCK_NONBLOCK | SOCK_CLOEXEC);
			struct conn *nc = conn_nueva(cfd);
			struct epoll_event nev = { .events = EPOLLIN, .data.ptr = nc };
			epoll_ctl(epfd, EPOLL_CTL_ADD, cfd, &nev);
		} else if (eventos[i].events & EPOLLIN) {
			atender_lectura(c);
		}
	}
}
