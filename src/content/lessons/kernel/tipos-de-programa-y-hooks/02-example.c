SEC("kprobe/do_unlinkat")     /* tipo KPROBE, enganchado a do_unlinkat */
SEC("xdp")                     /* tipo XDP, se ata a una interfaz de red */
SEC("lsm/file_open")           /* tipo LSM, al hook de seguridad file_open */
SEC("tp/sched/sched_switch")   /* tipo TRACEPOINT, al cambio de contexto */
