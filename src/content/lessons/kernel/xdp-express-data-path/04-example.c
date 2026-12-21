#include <linux/bpf.h>
#include <bpf/bpf_helpers.h>
#include <bpf/bpf_endian.h>
#include <linux/if_ether.h>
#include <linux/ip.h>

SEC("xdp")
int xdp_filtro(struct xdp_md *ctx)
{
	void *data     = (void *)(long)ctx->data;
	void *data_end = (void *)(long)ctx->data_end;
	struct ethhdr *eth = data;

	if ((void *)(eth + 1) > data_end)     /* comprobacion de limites obligatoria */
		return XDP_DROP;

	if (eth->h_proto != bpf_htons(ETH_P_IP))
		return XDP_PASS;                  /* no es IPv4: que siga la pila */

	struct iphdr *ip = (void *)(eth + 1);
	if ((void *)(ip + 1) > data_end)      /* acotar de nuevo antes de leer ip */
		return XDP_DROP;

	if (ip->protocol == IPPROTO_ICMP)
		return XDP_DROP;                  /* tira todo el ICMP, a velocidad de linea */

	return XDP_PASS;
}

char _license[] SEC("license") = "GPL";
