struct {
	__uint(type, BPF_MAP_TYPE_PROG_ARRAY);
	__uint(max_entries, 8);
	__type(key, u32);
	__type(value, u32);   /* descriptores de otros programas */
} etapas SEC(".maps");

SEC("xdp")
int despachador(struct xdp_md *ctx)
{
	u32 etapa = clasifica(ctx);
	bpf_tail_call(ctx, &etapas, etapa);   /* si existe, no vuelve aquí */
	return XDP_PASS;                       /* solo si la ranura estaba vacía */
}
