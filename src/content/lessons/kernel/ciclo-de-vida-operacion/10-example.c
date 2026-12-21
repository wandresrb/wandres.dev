struct io_uring_cqe {
    __u64 user_data;   /* la MISMA etiqueta que pusiste en el SQE       */
    __s32 res;         /* resultado: >= 0 exito (bytes), < 0 es -errno  */
    __u32 flags;       /* IORING_CQE_F_MORE, IORING_CQE_F_BUFFER...     */
};
