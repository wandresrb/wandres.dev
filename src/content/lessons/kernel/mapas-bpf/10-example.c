static int al_evento(void *ctx, void *data, size_t len)
{
	const struct evento *e = data;
	printf("exec pid=%u comm=%s\n", e->pid, e->comm);
	return 0;
}

struct ring_buffer *rb = ring_buffer__new(bpf_map__fd(skel->maps.eventos),
					  al_evento, NULL, NULL);
while (!parar)
	ring_buffer__poll(rb, 100 /* ms */);
