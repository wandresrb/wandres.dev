/* LINK_TIMEOUT: cancelar el recv del eslabón previo si supera 5 segundos */
struct __kernel_timespec ts = { .tv_sec = 5 };
sqe = io_uring_get_sqe(&ring);
io_uring_prep_recv(sqe, fd, buf, len, 0);
sqe->flags |= IOSQE_IO_LINK;                 /* el timeout se enlaza a este recv */

sqe = io_uring_get_sqe(&ring);
io_uring_prep_link_timeout(sqe, &ts, 0);     /* si el recv tarda, recibe -ECANCELED y el timeout -ETIME */
io_uring_submit(&ring);
