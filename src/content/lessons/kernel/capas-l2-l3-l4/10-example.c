/* El campo protocolo de IP indexa la tabla de L4; el handler es tcp_v4_rcv o udp_rcv */
void ip_protocol_deliver_rcu(struct net *net, struct sk_buff *skb, int protocol)
{
	const struct net_protocol *ipprot;

	ipprot = rcu_dereference(inet_protos[protocol]);
	if (ipprot)
		ipprot->handler(skb);       /* entra en L4 */
	else
		icmp_send(skb, ICMP_DEST_UNREACH, ICMP_PROT_UNREACH, 0);
}
