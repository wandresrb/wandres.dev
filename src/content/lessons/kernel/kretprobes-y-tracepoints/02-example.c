#include <linux/kernel.h>
#include <linux/module.h>
#include <linux/kprobes.h>
#include <linux/ktime.h>

static struct kretprobe rp = {
	.kp.symbol_name = "vfs_read",
	.maxactive      = 64,               /* retornos concurrentes rastreables */
	.data_size      = sizeof(ktime_t),  /* memoria privada por instancia */
};

/* corre a la ENTRADA: sella el instante de inicio */
static int entrada(struct kretprobe_instance *ri, struct pt_regs *regs)
{
	ktime_t *t0 = (ktime_t *)ri->data;
	*t0 = ktime_get();
	return 0;   /* 0 = arma el retorno; distinto de 0 = omitelo */
}

/* corre en el RETORNO: mide la latencia y lee el valor devuelto */
static int retorno(struct kretprobe_instance *ri, struct pt_regs *regs)
{
	ktime_t *t0 = (ktime_t *)ri->data;
	long ret = regs_return_value(regs);
	s64 ns = ktime_to_ns(ktime_sub(ktime_get(), *t0));

	pr_info("vfs_read devolvio %ld en %lld ns\n", ret, ns);
	return 0;
}

static int __init mi_init(void)
{
	rp.entry_handler = entrada;
	rp.handler       = retorno;
	return register_kretprobe(&rp);
}

static void __exit mi_exit(void)
{
	pr_info("kretprobe: %d retornos perdidos\n", rp.nmissed);
	unregister_kretprobe(&rp);
}

module_init(mi_init);
module_exit(mi_exit);
MODULE_LICENSE("GPL");
