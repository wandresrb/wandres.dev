/* io_uring: modelo de COMPLETADO. Pides el recv; te avisa cuando YA está hecho */
struct io_uring_sqe *sqe = io_uring_get_sqe(&ring);
io_uring_prep_recv(sqe, fd, buf, len, 0);
io_uring_submit(&ring);

struct io_uring_cqe *cqe;
io_uring_wait_cqe(&ring, &cqe);
ssize_t r = cqe->res;                             /* el dato ya está en buf, sin otra syscall */
io_uring_cqe_seen(&ring, cqe);
