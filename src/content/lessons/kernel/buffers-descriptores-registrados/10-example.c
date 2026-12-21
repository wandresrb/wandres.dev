/* Ahora sqe->fd es un índice; IOSQE_FIXED_FILE se lo dice al kernel */
struct io_uring_sqe *sqe = io_uring_get_sqe(&ring);
io_uring_prep_read(sqe, /*index=*/3, buf, len, offset);
sqe->flags |= IOSQE_FIXED_FILE;   /* fd=3 => cuarta entrada de la tabla registrada */
io_uring_submit(&ring);
