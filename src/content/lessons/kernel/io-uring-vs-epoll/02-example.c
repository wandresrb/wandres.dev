/* preparar ocho lecturas y entregarlas TODAS con una sola syscall */
for (int i = 0; i < 8; i++) {
    struct io_uring_sqe *sqe = io_uring_get_sqe(&ring);
    io_uring_prep_read(sqe, fds[i], bufs[i], 4096, 0);
    io_uring_sqe_set_data64(sqe, i);
}
io_uring_submit_and_wait(&ring, 8);   /* 1 syscall: envia 8, espera 8 */
