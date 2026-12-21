/* timerfd: un temporizador periodico como fd dentro de epoll */
int tfd = timerfd_create(CLOCK_MONOTONIC, TFD_NONBLOCK | TFD_CLOEXEC);

struct itimerspec spec = {
	.it_value    = { .tv_sec = 1, .tv_nsec = 0 },   /* primer disparo al segundo */
	.it_interval = { .tv_sec = 1, .tv_nsec = 0 },   /* y luego cada segundo */
};
timerfd_settime(tfd, 0, &spec, NULL);
epoll_ctl(epfd, EPOLL_CTL_ADD, tfd, &(struct epoll_event){ .events = EPOLLIN, .data.fd = tfd });

/* en el bucle, al activarse tfd: */
uint64_t expiraciones;
read(tfd, &expiraciones, sizeof(expiraciones));   /* cuantas veces vencio desde la ultima lectura */
