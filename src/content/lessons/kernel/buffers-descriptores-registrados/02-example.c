/* Lectura io_uring normal: el fd se resuelve y el búfer se fija EN CADA sqe */
struct io_uring_sqe *sqe = io_uring_get_sqe(&ring);
io_uring_prep_read(sqe, fd, buf, len, offset);
io_uring_submit(&ring);
/* Por cada envío el kernel hace fget(fd) + get_user_pages(buf) y los deshace al completar */
