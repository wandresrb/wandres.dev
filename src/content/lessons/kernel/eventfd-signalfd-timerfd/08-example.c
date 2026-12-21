/* un unico bucle despacha sockets, timers, senales y avisos por igual */
int n = epoll_wait(epfd, ev, MAX, -1);
for (int i = 0; i < n; i++) {
	int fd = ev[i].data.fd;
	if (fd == sfd)        atender_senal(sfd);     /* signalfd */
	else if (fd == tfd)   atender_tick(tfd);      /* timerfd  */
	else if (fd == efd)   atender_aviso(efd);     /* eventfd  */
	else                  atender_conexion(fd);   /* socket   */
}
