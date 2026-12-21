/* Sustituir dos ranuras sin desregistrar la tabla completa */
int nuevos[2] = { fd_a, fd_b };
io_uring_register_files_update(&ring, /*off=*/10, nuevos, 2);
