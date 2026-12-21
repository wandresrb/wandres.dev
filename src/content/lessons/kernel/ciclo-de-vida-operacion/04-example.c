unsigned tail  = *sq_tail;
unsigned index = tail & *sq_mask;         /* mascara, no modulo */
struct io_uring_sqe *sqe = &sqes[index];

memset(sqe, 0, sizeof *sqe);
sqe->opcode    = IORING_OP_READ;
sqe->fd        = fd;
sqe->addr      = (unsigned long) buf;     /* a donde leer */
sqe->len       = 4096;                    /* cuanto        */
sqe->off       = 0;                       /* desde donde   */
sqe->user_data = 0xC0FFEE;                /* etiqueta de correlacion */
