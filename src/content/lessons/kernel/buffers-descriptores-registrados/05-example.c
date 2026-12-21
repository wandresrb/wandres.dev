/* READ_FIXED no vuelve a fijar páginas: entrega buf_index y el kernel busca el pin */
struct io_uring_sqe *sqe = io_uring_get_sqe(&ring);
io_uring_prep_read_fixed(sqe, fd, buffers[i], len, offset, /*buf_index=*/i);
io_uring_submit(&ring);
