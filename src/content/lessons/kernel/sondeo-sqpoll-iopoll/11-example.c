/* Segundo anillo que reutiliza el hilo SQPOLL del primero, sin gastar otro núcleo */
struct io_uring_params p2 = { };
p2.flags = IORING_SETUP_SQPOLL | IORING_SETUP_ATTACH_WQ;
p2.wq_fd = ring.ring_fd;                  /* reutiliza el hilo de sondeo ya existente */
io_uring_queue_init_params(4096, &ring2, &p2);
