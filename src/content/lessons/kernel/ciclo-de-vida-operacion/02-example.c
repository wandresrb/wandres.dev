struct io_uring_sqe {
    __u8  opcode;      /* IORING_OP_READ, _WRITE, _RECV, _ACCEPT... */
    __u8  flags;       /* IOSQE_IO_LINK, IOSQE_FIXED_FILE...        */
    __u16 ioprio;
    __s32 fd;          /* el descriptor sobre el que operar         */
    __u64 off;         /* offset (o addr2, segun el opcode)         */
    __u64 addr;        /* direccion del buffer de usuario           */
    __u32 len;         /* cuantos bytes                             */
    /* ... union de flags especificos del opcode ...                */
    __u64 user_data;   /* TU etiqueta: vuelve intacta en el CQE     */
    /* ... buf_index, personality, padding hasta 64 bytes ...       */
};
