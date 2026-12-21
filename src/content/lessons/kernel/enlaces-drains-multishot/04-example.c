/* open -> read -> close encadenados, pasando el descriptor por la tabla registrada */
sqe = io_uring_get_sqe(&ring);
io_uring_prep_openat_direct(sqe, AT_FDCWD, path, O_RDONLY, 0, /*file_index=*/7);
sqe->flags |= IOSQE_IO_LINK;

sqe = io_uring_get_sqe(&ring);
io_uring_prep_read(sqe, /*index=*/7, buf, len, 0);
sqe->flags |= (IOSQE_FIXED_FILE | IOSQE_IO_LINK);

sqe = io_uring_get_sqe(&ring);
io_uring_prep_close_direct(sqe, /*file_index=*/7);
io_uring_submit(&ring);              /* tres operaciones, un envío, cero regresos a userspace */
