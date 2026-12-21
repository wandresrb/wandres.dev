struct iphdr ip;
if (bpf_skb_load_bytes(skb, ETH_HLEN, &ip, sizeof(ip)) < 0)
	return TC_ACT_OK;   /* el auxiliar comprobó los límites; ip es seguro */
