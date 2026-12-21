# quién abre qué fichero, en vivo
bpftrace -e 'tracepoint:syscalls:sys_enter_openat {
    printf("%-16s %s\n", comm, str(args.filename)); }'

# histograma del tamaño de las lecturas de fichero
bpftrace -e 'kprobe:vfs_read { @ = hist(arg2); }'

# perfil de CPU: pilas del kernel muestreadas a 99 Hz
bpftrace -e 'profile:hz:99 { @[kstack] = count(); }'
