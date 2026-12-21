u64 ahora  = bpf_ktime_get_ns();               /* reloj monotónico en ns */
u64 idpid  = bpf_get_current_pid_tgid();        /* pid y tgid empaquetados */
u32 pid    = idpid >> 32;
void *val  = bpf_map_lookup_elem(&mapa, &pid);  /* acceso a un mapa */
bpf_probe_read_kernel(&dst, sizeof(dst), src);  /* lectura segura del kernel */
