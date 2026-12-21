/* epoll: modelo de PREPARADO. Te avisa que el socket está listo; TÚ haces el recv */
int n = epoll_wait(epfd, events, MAXEV, -1);      /* syscall 1: quién está listo */
for (int i = 0; i < n; i++) {
	int fd = events[i].data.fd;
	ssize_t r = recv(fd, buf, len, 0);            /* syscall 2..N: una por socket listo */
	/* ...procesar r bytes... */
}
