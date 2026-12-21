# el plano de control lee por el sistema de ficheros de bpf, sin tocar el camino rapido
bpftool map dump name stats     # contadores de pasados y tirados, por CPU
bpftool prog show               # el programa XDP cargado y su JIT
ip -s link show dev eth0        # gancho xdp y contadores del driver
