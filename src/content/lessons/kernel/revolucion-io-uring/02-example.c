int ep = epoll_create1(0);
struct epoll_event ev = { .events = EPOLLIN, .data.fd = sock };
epoll_ctl(ep, EPOLL_CTL_ADD, sock, &ev);

struct epoll_event listos[64];
for (;;) {
    int n = epoll_wait(ep, listos, 64, -1);              /* 1 syscall: espera */
    for (int i = 0; i < n; i++) {
        char buf[4096];
        ssize_t r = read(listos[i].data.fd, buf, sizeof buf); /* +1 syscall cada uno */
        procesar(buf, r);
    }
}
