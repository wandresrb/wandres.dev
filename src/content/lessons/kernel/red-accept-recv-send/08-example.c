/* Cliente: connect encadenado con send; conexión y primera petición en un solo envío */
struct io_uring_sqe *sqe = io_uring_get_sqe(&ring);
io_uring_prep_connect(sqe, sock, (struct sockaddr *)&addr, sizeof(addr));
sqe->flags |= IOSQE_IO_LINK;                      /* el send espera a que el connect complete */

sqe = io_uring_get_sqe(&ring);
io_uring_prep_send(sqe, sock, req, req_len, 0);
io_uring_submit(&ring);                           /* handshake y petición sin round-trip extra */
