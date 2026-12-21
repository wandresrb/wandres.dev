struct {
	__uint(type, BPF_MAP_TYPE_LRU_HASH);
	__type(key, __be32);          /* IP de origen */
	__type(value, __u64);         /* paquetes en la ventana */
	__uint(max_entries, 1000000);
} vistos SEC(".maps");

struct {
	__uint(type, BPF_MAP_TYPE_PERCPU_ARRAY);
	__type(key, __u32);
	__type(value, __u64);
	__uint(max_entries, 2);       /* indice 0: pasados, indice 1: tirados */
} stats SEC(".maps");

SEC("xdp")
int xdp_ddos(struct xdp_md *ctx)
{
	void *data = (void *)(long)ctx->data, *end = (void *)(long)ctx->data_end;
	struct ethhdr *eth = data;

	if ((void *)(eth + 1) > end)
		return XDP_DROP;
	if (eth->h_proto != bpf_htons(ETH_P_IP))
		return XDP_PASS;

	struct iphdr *ip = (void *)(eth + 1);
	if ((void *)(ip + 1) > end)
		return XDP_DROP;

	__u64 uno = 1, *n = bpf_map_lookup_elem(&vistos, &ip->saddr);
	if (n)
		__sync_fetch_and_add(n, 1);
	else
		bpf_map_update_elem(&vistos, &ip->saddr, &uno, BPF_ANY);

	__u32 idx = (n && *n > UMBRAL_PPS) ? 1 : 0;
	__u64 *c = bpf_map_lookup_elem(&stats, &idx);
	if (c)
		__sync_fetch_and_add(c, 1);
	return idx ? XDP_DROP : XDP_PASS;    /* a velocidad de linea, sin skb */
}
