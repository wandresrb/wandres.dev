static unsigned int mi_hook(void *priv, struct sk_buff *skb,
			    const struct nf_hook_state *state)
{
	struct iphdr *iph = ip_hdr(skb);   /* la cabecera IP, marcada en la leccion 2 */

	if (iph->protocol == IPPROTO_ICMP)
		return NF_DROP;             /* descarta todo ICMP, en silencio */

	return NF_ACCEPT;                   /* deja seguir al resto */
}

static const struct nf_hook_ops mi_ops = {
	.hook		= mi_hook,
	.pf		= NFPROTO_IPV4,
	.hooknum	= NF_INET_PRE_ROUTING,
	.priority	= NF_IP_PRI_FIRST,       /* actua antes que otros hooks del punto */
};

static int __init mi_init(void)
{
	return nf_register_net_hook(&init_net, &mi_ops);  /* por cada namespace de red */
}
static void __exit mi_exit(void)
{
	nf_unregister_net_hook(&init_net, &mi_ops);
}
