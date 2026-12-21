struct io_uring_params p;
memset(&p, 0, sizeof p);

int ring_fd = syscall(__NR_io_uring_setup, 256, &p);   /* 256 entradas */
if (ring_fd < 0) { perror("io_uring_setup"); exit(1); }

/* p.sq_off y p.cq_off traen los offsets de head, tail, ring_mask, array... */
/* p.features indica capacidades como IORING_FEAT_SINGLE_MMAP                */
