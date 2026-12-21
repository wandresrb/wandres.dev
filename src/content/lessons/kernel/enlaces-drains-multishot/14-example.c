/* accept multishot: UNA sqe acepta conexiones sin cesar */
struct io_uring_sqe *sqe = io_uring_get_sqe(&ring);
io_uring_prep_multishot_accept(sqe, listen_fd, NULL, NULL, 0);
io_uring_submit(&ring);

struct io_uring_cqe *cqe;
while (io_uring_wait_cqe(&ring, &cqe) == 0) {
	int conn_fd = cqe->res;                   /* cada conexión entrante es un CQE */
	if (!(cqe->flags & IORING_CQE_F_MORE)) {
		/* F_MORE=0: la petición multishot terminó; hay que re-armarla */
	}
	io_uring_cqe_seen(&ring, cqe);
}
