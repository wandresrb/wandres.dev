/* poll multishot: una suscripción que dispara un CQE por cada evento, sin rearmar */
struct io_uring_sqe *sqe = io_uring_get_sqe(&ring);
io_uring_prep_poll_multishot(sqe, fd, POLLIN);
io_uring_submit(&ring);
/* mientras cqe->flags tenga IORING_CQE_F_MORE, la suscripción sigue activa */
