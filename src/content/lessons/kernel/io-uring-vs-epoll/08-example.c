struct io_uring_params p = { 0 };
p.flags = IORING_SETUP_SQPOLL;
p.sq_thread_idle = 2000;                 /* el hilo duerme tras 2 s ocioso */
io_uring_queue_init_params(256, &ring, &p);
/* ahora io_uring_submit puede no ejecutar NINGUNA llamada al sistema */
