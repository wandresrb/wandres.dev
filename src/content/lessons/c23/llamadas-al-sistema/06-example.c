ssize_t n;
do {
    n = read(fd, buf, tam);
} while (n == -1 && errno == EINTR);
