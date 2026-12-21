/* Fijar los buffers UNA vez: el kernel los mapea de forma persistente */
struct iovec iov = { .iov_base = buf, .iov_len = len };
io_uring_register_buffers(&ring, &iov, 1);

/* Envio zero-copy encolado en el anillo, sin syscall por operacion */
struct io_uring_sqe *sqe = io_uring_get_sqe(&ring);
io_uring_prep_send_zc(sqe, fd, buf, len, 0, 0);
io_uring_submit(&ring);
