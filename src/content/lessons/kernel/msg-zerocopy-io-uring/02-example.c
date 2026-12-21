/* Una vez por socket: habilitar zero-copy */
int one = 1;
setsockopt(fd, SOL_SOCKET, SO_ZEROCOPY, &one, sizeof one);

/* Por envio: el kernel NO copia; fija las paginas de 'buf' */
ssize_t n = send(fd, buf, len, MSG_ZEROCOPY);
