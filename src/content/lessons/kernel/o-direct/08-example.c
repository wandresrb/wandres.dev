/* io_uring brilla justo aqui: E/S directa y asincrona, sin copia al cache */
struct io_uring_sqe *sqe = io_uring_get_sqe(&ring);
io_uring_prep_read(sqe, fd, buf, len, offset);   /* fd abierto con O_DIRECT */
io_uring_submit(&ring);
/* ...haces otro trabajo mientras el DMA vuela... */
io_uring_wait_cqe(&ring, &cqe);                  /* recoge la E/S completada */
