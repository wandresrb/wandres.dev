struct epoll_event {
	__u32     events;   /* EPOLLIN, EPOLLOUT, EPOLLET, EPOLLONESHOT... */
	epoll_data_t data;  /* union: ptr, fd, u32, u64: te lo devuelven tal cual */
};
