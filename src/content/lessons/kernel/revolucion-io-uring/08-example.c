/* el mismo trabajo, en completion: describe, envia, recoge */
struct io_uring_sqe *sqe = io_uring_get_sqe(&ring);
io_uring_prep_read(sqe, fd, buf, 4096, 0);  /* vale para archivos, O_DIRECT y sockets por igual */
io_uring_submit(&ring);                     /* una sola syscall envia el lote */
struct io_uring_cqe *cqe;
io_uring_wait_cqe(&ring, &cqe);             /* cqe->res: bytes leidos, o negativo si -errno */
