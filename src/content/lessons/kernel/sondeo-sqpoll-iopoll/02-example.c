struct io_uring ring;
struct io_uring_params p = { };
p.flags          = IORING_SETUP_SQPOLL;
p.sq_thread_idle = 2000;                  /* ms sin trabajo antes de que el hilo se duerma */
io_uring_queue_init_params(4096, &ring, &p);
