/* recv que no retorna hasta reunir len bytes: el kernel gestiona las lecturas parciales */
struct io_uring_sqe *sqe = io_uring_get_sqe(&ring);
io_uring_prep_recv(sqe, fd, buf, len, MSG_WAITALL);
io_uring_submit(&ring);
