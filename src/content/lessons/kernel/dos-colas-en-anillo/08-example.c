/* AIO nativa: cada envio COPIA los iocb al kernel y cruza la frontera, siempre */
io_submit(ctx, n, iocbs);                 /* n estructuras copiadas, 1 syscall */

/* io_uring: el SQE ya vive donde el kernel lee; publicar = escribir + indice */
for (int i = 0; i < n; i++) {
    struct io_uring_sqe *sqe = &sqes[(*sq_tail + i) & *sq_mask];
    /* ...rellenar sqe en la memoria COMPARTIDA: cero copias al kernel... */
}
smp_store_release(sq_tail, *sq_tail + n);   /* publica el lote entero de golpe */
syscall(__NR_io_uring_enter, ring_fd, n, 0, 0, NULL, 0); /* 1 syscall para n; o 0 con SQPOLL */
