io_uring_prep_read(sqe, fd, buf, len, off);     /* archivo regular, bufferizado o O_DIRECT */
io_uring_prep_recv(sqe, sock, buf, len, 0);     /* red */
io_uring_prep_accept(sqe, lfd, NULL, NULL, 0);  /* aceptar conexiones */
io_uring_prep_openat(sqe, AT_FDCWD, ruta, O_RDONLY, 0); /* incluso abrir archivos */
io_uring_prep_statx(sqe, fd, "", AT_EMPTY_PATH, STATX_SIZE, &stx);
io_uring_prep_fsync(sqe, fd, 0);                /* durabilidad, tambien asincrona */
