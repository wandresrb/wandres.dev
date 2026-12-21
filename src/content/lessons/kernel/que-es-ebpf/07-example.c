/* una sola syscall, decenas de comandos */
int bpf(int cmd, union bpf_attr *attr, unsigned int size);

enum bpf_cmd {
	BPF_MAP_CREATE,       /* crear un mapa */
	BPF_MAP_UPDATE_ELEM,  /* escribir en un mapa */
	BPF_PROG_LOAD,        /* verificar y cargar un programa */
	BPF_PROG_ATTACH,      /* enganchar a un gancho */
	BPF_BTF_LOAD,         /* cargar información de tipos */
	/* ... y muchos más ... */
};
