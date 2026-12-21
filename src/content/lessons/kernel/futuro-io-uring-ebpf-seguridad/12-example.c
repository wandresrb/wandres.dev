/* Anillo confinado: nace deshabilitado y solo se permiten READ y WRITE */
struct io_uring ring;
struct io_uring_params p = { .flags = IORING_SETUP_R_DISABLED };
io_uring_queue_init_params(256, &ring, &p);

struct io_uring_restriction res[] = {
	{ .opcode = IORING_RESTRICTION_SQE_OP, .sqe_op = IORING_OP_READ  },
	{ .opcode = IORING_RESTRICTION_SQE_OP, .sqe_op = IORING_OP_WRITE },
};
io_uring_register_restrictions(&ring, res, 2);
io_uring_enable_rings(&ring);   /* a partir de aquí, solo READ y WRITE en este anillo */
