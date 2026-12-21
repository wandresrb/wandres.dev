struct iovec iov = { .iov_base = buf, .iov_len = len };

/* Regala las paginas de 'buf' a la tuberia: cero copias si esta alineado */
vmsplice(p[1], &iov, 1, SPLICE_F_GIFT);
splice(p[0], NULL, sock_fd, NULL, len, SPLICE_F_MOVE);
