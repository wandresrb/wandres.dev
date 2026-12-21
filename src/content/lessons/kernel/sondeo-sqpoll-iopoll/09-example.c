struct io_uring_params p = { };
p.flags          = IORING_SETUP_SQPOLL | IORING_SETUP_SQ_AFF;
p.sq_thread_cpu  = 5;                     /* clavar el hilo a un núcleo dedicado */
p.sq_thread_idle = 1000;
io_uring_queue_init_params(4096, &ring, &p);
