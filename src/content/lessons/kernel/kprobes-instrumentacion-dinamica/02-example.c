#include <linux/kernel.h>
#include <linux/module.h>
#include <linux/kprobes.h>

static struct kprobe kp = {
	.symbol_name = "kernel_clone",   /* la ruta moderna de fork() */
	.offset      = 0,                /* la primera instruccion de la funcion */
};

static int handler_pre(struct kprobe *p, struct pt_regs *regs)
{
	pr_info("kprobe: %s ip=%px flags=%lx\n",
		p->symbol_name, (void *)regs->ip, regs->flags);
	return 0;   /* 0 = continua normal; distinto de 0 esta reservado */
}

static void handler_post(struct kprobe *p, struct pt_regs *regs,
			 unsigned long flags)
{
	pr_info("kprobe: %s post-ejecucion\n", p->symbol_name);
}

static int __init mi_init(void)
{
	int ret;

	kp.pre_handler  = handler_pre;
	kp.post_handler = handler_post;

	ret = register_kprobe(&kp);
	if (ret < 0) {
		pr_err("register_kprobe fallo: %d\n", ret);
		return ret;
	}
	pr_info("kprobe plantado en %s (%px)\n", kp.symbol_name, kp.addr);
	return 0;
}

static void __exit mi_exit(void)
{
	unregister_kprobe(&kp);
	pr_info("kprobe retirado\n");
}

module_init(mi_init);
module_exit(mi_exit);
MODULE_LICENSE("GPL");
