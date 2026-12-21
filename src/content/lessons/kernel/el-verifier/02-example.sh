$ bpftool prog load malo.o /sys/fs/bpf/malo
libbpf: prog 'filtra': BPF program load failed: Permission denied
0: R1=ctx() R10=fp0
0: (61) r2 = *(u32 *)(r1 +0)      ; r2 = ctx->data
1: (61) r3 = *(u32 *)(r1 +4)      ; r3 = ctx->data_end
2: (bf) r4 = r2
3: (07) r4 += 14
; falta comprobar r4 contra r3 antes de leer
4: (71) r5 = *(u8 *)(r2 +12)
invalid access to packet, off=12 size=1, R2 offset is outside of the packet
