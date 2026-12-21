struct {
	__uint(type, BPF_MAP_TYPE_PERCPU_ARRAY);
	__uint(max_entries, 1);
	__type(key, u32);
	__type(value, u64);
} bytes_totales SEC(".maps");

SEC("xdp")
int contabiliza(struct xdp_md *ctx)
{
	u32 clave = 0;
	u64 len = ctx->data_end - ctx->data;
	u64 *acc = bpf_map_lookup_elem(&bytes_totales, &clave);

	if (acc)
		*acc += len;    /* sin átomos: esta CPU es dueña de su copia */
	return XDP_PASS;
}
