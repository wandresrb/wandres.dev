struct io_uring_cqe *cqe;
io_uring_wait_cqe(&ring, &cqe);

if (cqe->flags & IORING_CQE_F_NOTIF) {
	/* el kernel ya no necesita el buffer: reutilizable */
	reciclar_buffer();
}
io_uring_cqe_seen(&ring, cqe);
