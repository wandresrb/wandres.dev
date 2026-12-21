static long cuerpo(u32 i, void *ctx)
{
	/* se verifica una vez, se ejecuta hasta 'n' veces en tiempo real */
	bpf_printk("iteracion %u\n", i);
	return 0;   /* devolver 1 abortaría el bucle antes */
}

SEC("raw_tp/sys_enter")
int recorre(void *ctx)
{
	bpf_loop(1000, cuerpo, NULL, 0);   /* cota estática: mil vueltas */
	return 0;
}
