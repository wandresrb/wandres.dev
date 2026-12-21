/* Forzar ejecución en un hilo io-wq cuando sabes que la operación va a bloquear */
struct io_uring_sqe *sqe = io_uring_get_sqe(&ring);
io_uring_prep_read(sqe, fd_lento, buf, len, 0);
sqe->flags |= IOSQE_ASYNC;           /* salta el intento en línea no bloqueante */
io_uring_submit(&ring);
