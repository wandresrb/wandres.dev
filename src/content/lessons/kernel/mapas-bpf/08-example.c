struct evento { u32 pid; u8 comm[16]; };

struct {
	__uint(type, BPF_MAP_TYPE_RINGBUF);
	__uint(max_entries, 256 * 1024);   /* tamaño en bytes, potencia de dos */
} eventos SEC(".maps");

SEC("tp/sched/sched_process_exec")
int al_exec(void *ctx)
{
	struct evento *e = bpf_ringbuf_reserve(&eventos, sizeof(*e), 0);
	if (!e)
		return 0;                              /* búfer lleno: se descarta */

	e->pid = bpf_get_current_pid_tgid() >> 32;
	bpf_get_current_comm(&e->comm, sizeof(e->comm));
	bpf_ringbuf_submit(e, 0);                      /* visible ya para el usuario */
	return 0;
}
