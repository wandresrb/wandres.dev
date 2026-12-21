/* Mando passthrough sobre un socket: consultar bytes pendientes sin recvmsg */
struct io_uring_sqe *sqe = io_uring_get_sqe(&ring);
io_uring_prep_cmd_sock(sqe, SOCKET_URING_OP_SIOCINQ, fd, 0, 0, NULL, 0);
io_uring_submit(&ring);
/* el resultado llega en cqe->res; NVMe passthrough usa el mismo IORING_OP_URING_CMD */
