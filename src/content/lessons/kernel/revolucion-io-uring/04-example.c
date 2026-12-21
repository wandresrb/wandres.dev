int fd = open("/var/lib/datos.bin", O_RDONLY);
struct epoll_event ev = { .events = EPOLLIN, .data.fd = fd };
/* falla con EPERM: epoll rechaza los archivos regulares,
   porque para el estan siempre listos y read() bloqueara igual en el disco */
if (epoll_ctl(ep, EPOLL_CTL_ADD, fd, &ev) < 0)
    perror("epoll_ctl");            /* EPERM */
