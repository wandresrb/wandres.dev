SEC("tp/raw_syscalls/sys_enter")
int cuenta(void *ctx)
{
	u32 pid = bpf_get_current_pid_tgid() >> 32;
	u64 *n = bpf_map_lookup_elem(&syscalls_por_pid, &pid);

	if (n)
		__sync_fetch_and_add(n, 1);     /* incremento atómico sobre el valor */
	else {
		u64 uno = 1;
		bpf_map_update_elem(&syscalls_por_pid, &pid, &uno, BPF_ANY);
	}
	return 0;
}
