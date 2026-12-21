struct sock {
	struct sock_common	__sk_common;      /* familia, estado, hashes */
	struct sk_buff_head	sk_receive_queue; /* paquetes recibidos */
	struct sk_buff_head	sk_write_queue;   /* pendientes de enviar */
	int			sk_rcvbuf;        /* limite del buffer de RX */
	int			sk_sndbuf;        /* limite del buffer de TX */
	struct proto		*sk_prot;         /* tcp_prot, udp_prot... */
	void			(*sk_data_ready)(struct sock *sk);  /* hay datos */
	void			(*sk_write_space)(struct sock *sk); /* hay hueco */
	/* ...cientos de campos mas... */
};
