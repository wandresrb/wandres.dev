/* copia encadenada: el write no arranca hasta que el read completa, sin volver a userspace */
sqe = io_uring_get_sqe(&ring);
io_uring_prep_read(sqe, fd_in, buf, 4096, off);
io_uring_sqe_set_flags(sqe, IOSQE_IO_LINK);     /* enlaza con el siguiente */

sqe = io_uring_get_sqe(&ring);
io_uring_prep_write(sqe, fd_out, buf, 4096, off);
io_uring_submit(&ring);                          /* una syscall para las dos */
