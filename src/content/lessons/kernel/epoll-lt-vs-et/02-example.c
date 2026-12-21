/* level-triggered: basta una lectura por aviso; el resto se reporta luego */
if (eventos[i].events & EPOLLIN) {
	ssize_t n = read(fd, buf, sizeof(buf));   /* lee un trozo y vuelve al bucle */
	if (n > 0)
		procesar(buf, n);                     /* si queda mas, epoll_wait lo dira otra vez */
}
