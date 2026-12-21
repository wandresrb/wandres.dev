struct io_uring ring;
io_uring_queue_init(256, &ring, 0);        /* setup + los tres mmap, en una linea */

struct io_uring_sqe *sqe = io_uring_get_sqe(&ring);  /* toma una ranura libre */
io_uring_prep_read(sqe, fd, buf, len, off);          /* rellena el SQE por ti  */
io_uring_sqe_set_data(sqe, ctx);                     /* user_data como puntero  */

io_uring_submit(&ring);                    /* publica con la barrera correcta */

struct io_uring_cqe *cqe;
io_uring_wait_cqe(&ring, &cqe);            /* bloquea hasta una finalizacion  */
/* ... usar cqe->res y io_uring_cqe_get_data(cqe) ... */
io_uring_cqe_seen(&ring, cqe);             /* marca visto y avanza la cabeza   */

io_uring_queue_exit(&ring);                /* desmonta todo */
