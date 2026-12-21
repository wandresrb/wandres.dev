/* accept_direct instala el socket en la tabla; IORING_FILE_INDEX_ALLOC elige la ranura */
struct io_uring_sqe *sqe = io_uring_get_sqe(&ring);
io_uring_prep_accept_direct(sqe, listen_fd, NULL, NULL, 0, IORING_FILE_INDEX_ALLOC);
io_uring_submit(&ring);
/* el CQE devuelve en cqe->res el índice asignado, listo para READ con IOSQE_FIXED_FILE */
