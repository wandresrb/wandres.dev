struct io_uring_params p = { };
p.flags = IORING_SETUP_IOPOLL;            /* solo E/S O_DIRECT de bloque; nada de bufferizado */
io_uring_queue_init_params(256, &ring, &p);

int fd = open("/dev/nvme0n1", O_RDONLY | O_DIRECT);
struct io_uring_sqe *sqe = io_uring_get_sqe(&ring);
io_uring_prep_read(sqe, fd, buf, 4096, offset);
io_uring_submit_and_wait(&ring, 1);       /* la recolección SONDEA la cola de completado */
