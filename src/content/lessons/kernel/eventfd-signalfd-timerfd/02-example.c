/* eventfd: notificar a un bucle de eventos desde otro hilo */
int efd = eventfd(0, EFD_NONBLOCK | EFD_CLOEXEC);
epoll_ctl(epfd, EPOLL_CTL_ADD, efd, &(struct epoll_event){ .events = EPOLLIN, .data.fd = efd });

/* hilo productor: empuja el bucle sin tuberias ni sockets */
uint64_t uno = 1;
write(efd, &uno, sizeof(uno));      /* suma 1 al contador y despierta epoll_wait */

/* en el bucle, al activarse efd: */
uint64_t cuenta;
read(efd, &cuenta, sizeof(cuenta)); /* devuelve el acumulado y lo pone a cero */
