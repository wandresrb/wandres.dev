/* esqueleto conceptual del reenvio de un balanceador L4 */
struct backend *b = maglev_lookup(&vip_ring, hash_5tupla(ip, l4));
if (!b)
	return XDP_PASS;
if (encap_ipip(ctx, b->addr) < 0)     /* envuelve en IPIP hacia el backend */
	return XDP_DROP;
return bpf_redirect_map(&tx_devs, b->oif, 0);  /* sale por la NIC del backend */
