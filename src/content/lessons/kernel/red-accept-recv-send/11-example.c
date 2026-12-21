/* recv multishot: una sqe recibe muchos mensajes; el kernel saca búferes del grupo 1 */
struct io_uring_sqe *sqe = io_uring_get_sqe(&ring);
io_uring_prep_recv_multishot(sqe, conn_fd, NULL, 0, 0);
sqe->flags     |= IOSQE_BUFFER_SELECT;
sqe->buf_group  = 1;
io_uring_submit(&ring);

/* en cada CQE, el id del búfer usado viaja en cqe->flags */
int bid = cqe->flags >> IORING_CQE_BUFFER_SHIFT;  /* qué búfer trae este mensaje */
/* ...procesar y luego devolver el búfer al anillo con io_uring_buf_ring_add... */
