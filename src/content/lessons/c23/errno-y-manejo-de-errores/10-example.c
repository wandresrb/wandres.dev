ssize_t n;
do { n = read(fd, buf, len); } while (n < 0 && errno == EINTR);
