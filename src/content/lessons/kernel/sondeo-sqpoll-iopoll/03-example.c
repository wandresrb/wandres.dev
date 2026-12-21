/* Envío sin syscall: rellenas el sqe y avanzas la cola; el hilo del kernel lo recoge */
struct io_uring_sqe *sqe = io_uring_get_sqe(&ring);
io_uring_prep_read_fixed(sqe, /*index=*/0, buf, len, off, /*buf_index=*/0);
sqe->flags |= IOSQE_FIXED_FILE;           /* el hilo del kernel no puede hacer fget: usa fijos */
io_uring_submit(&ring);                   /* si el hilo está despierto, NO llama a io_uring_enter */
