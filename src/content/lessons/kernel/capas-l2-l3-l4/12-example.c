static const struct net_protocol tcp_protocol = {
	.handler	= tcp_v4_rcv,
	.err_handler	= tcp_v4_err,
	.no_policy	= 1,
};

inet_add_protocol(&tcp_protocol, IPPROTO_TCP);
inet_add_protocol(&udp_protocol, IPPROTO_UDP);
