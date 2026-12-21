/* Registrar una tabla de descriptores elimina el fget/fput por operación */
int fds[N];
/* ...abrir o aceptar N descriptores en fds[]... */
io_uring_register_files(&ring, fds, N);
