/* net/ipv4/af_inet.c: IPv4 se inscribe como consumidor de tramas ETH_P_IP */
static struct packet_type ip_packet_type __read_mostly = {
	.type		= cpu_to_be16(ETH_P_IP),
	.func		= ip_rcv,           /* manejador de un solo skb */
	.list_func	= ip_list_rcv,      /* recepcion en lote, amortiza el coste */
};

dev_add_pack(&ip_packet_type);          /* lo enchufa a ptype_base */
