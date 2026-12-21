/* crear el conjunto y registrar el socket de escucha UNA vez */
int epfd = epoll_create1(EPOLL_CLOEXEC);

struct epoll_event ev = {
	.events   = EPOLLIN,
	.data.ptr = &conn_escucha,   /* adjunta tu objeto: lo recuperas sin buscarlo */
};
epoll_ctl(epfd, EPOLL_CTL_ADD, lfd, &ev);
