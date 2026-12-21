/* EPOLLONESHOT: un solo hilo toca la conexion; hay que rearmar tras atenderla */
struct epoll_event ev = { .events = EPOLLIN | EPOLLET | EPOLLONESHOT, .data.ptr = c };
epoll_ctl(epfd, EPOLL_CTL_ADD, c->fd, &ev);

/* ...tras drenar por completo en el hilo trabajador... */
ev.events = EPOLLIN | EPOLLET | EPOLLONESHOT;
epoll_ctl(epfd, EPOLL_CTL_MOD, c->fd, &ev);   /* devolver el fd al conjunto activo */
