/* include/uapi/linux/fuse.h (recortado) */
struct fuse_in_header {
	uint32_t	len;
	uint32_t	opcode;   /* FUSE_LOOKUP, FUSE_GETATTR, FUSE_READ, FUSE_WRITE... */
	uint64_t	unique;   /* casa la respuesta con esta peticion */
	uint64_t	nodeid;   /* el inodo destino, referido por un numero opaco */
	uint32_t	uid;
	uint32_t	gid;
	uint32_t	pid;
	/* ... */
};

struct fuse_out_header {
	uint32_t	len;
	int32_t		error;    /* 0 en exito, o -errno */
	uint64_t	unique;   /* el mismo unique de la peticion */
};
