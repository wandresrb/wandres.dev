/* bufferizada pero sin ensuciar el cache a largo plazo: ideal para copias grandes */
struct iovec iov = { .iov_base = buf, .iov_len = len };
preadv2(fd, &iov, 1, offset, RWF_DONTCACHE);
