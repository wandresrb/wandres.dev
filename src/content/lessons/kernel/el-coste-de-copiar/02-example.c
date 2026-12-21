/* Servir un fichero por un socket: la version ingenua */
char buf[65536];
ssize_t n;

while ((n = read(file_fd, buf, sizeof buf)) > 0) {   /* page cache -> buf usuario */
    char *p = buf;
    while (n > 0) {
        ssize_t m = write(sock_fd, p, n);            /* buf usuario -> buf socket */
        if (m < 0)
            return -1;
        p += m;
        n -= m;
    }
}
