/* Cadena recv -> send: reenviar lo recibido sin pasar por userspace */
struct io_uring_sqe *sqe;

sqe = io_uring_get_sqe(&ring);
io_uring_prep_recv(sqe, conn_fd, buf, len, 0);
sqe->flags |= IOSQE_IO_LINK;         /* el send NO arranca hasta que este recv complete */

sqe = io_uring_get_sqe(&ring);
io_uring_prep_send(sqe, peer_fd, buf, len, 0);
io_uring_submit(&ring);              /* un solo envío para las dos operaciones dependientes */
