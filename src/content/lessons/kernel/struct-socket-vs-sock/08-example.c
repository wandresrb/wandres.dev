/* net/ipv4/af_inet.c, esqueleto de inet_create */
static int inet_create(struct net *net, struct socket *sock, int protocol, int kern)
{
	struct inet_protosw *answer;  /* elegido por type+protocol: TCP, UDP, RAW */
	struct sock *sk;

	sock->ops = answer->ops;      /* p.ej. inet_stream_ops (proto_ops) */
	sk = sk_alloc(net, PF_INET, GFP_KERNEL, answer->prot, kern);  /* answer->prot = tcp_prot */
	sock_init_data(sock, sk);     /* enlaza sock<->sk y fija valores por defecto */
	if (sk->sk_prot->init)
		sk->sk_prot->init(sk);        /* tcp_v4_init_sock */
	return 0;
}
