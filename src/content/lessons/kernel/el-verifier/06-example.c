u32 idx = bpf_get_prandom_u32();  /* idx totalmente desconocido */
idx &= 0xff;                       /* ahora el verifier sabe: entre 0 y 255 */
u64 v = tabla[idx];                /* seguro si tabla tiene 256 entradas */
