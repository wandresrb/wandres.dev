/* una sola syscall: entrega 1 sumision y espera a que 1 finalice */
syscall(__NR_io_uring_enter, ring_fd, 1, 1, IORING_ENTER_GETEVENTS, NULL, 0);
