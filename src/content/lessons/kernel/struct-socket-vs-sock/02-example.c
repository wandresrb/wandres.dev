struct socket {
	socket_state		state;   /* SS_UNCONNECTED, SS_CONNECTED... */
	short			type;    /* SOCK_STREAM, SOCK_DGRAM... */
	unsigned long		flags;
	struct file		*file;   /* el fichero VFS asociado */
	struct sock		*sk;     /* el estado del protocolo */
	const struct proto_ops	*ops;    /* operaciones de la familia */
	struct socket_wq	wq;      /* cola de espera para poll/epoll */
};
