#include <linux/timer.h>

struct mi_dispositivo {
	struct timer_list	watchdog;
	void __iomem		*regs;
	unsigned int		fallos;
};

/* el callback moderno recibe el propio timer, no un unsigned long */
static void watchdog_fn(struct timer_list *t)
{
	struct mi_dispositivo *dev = timer_container_of(dev, t, watchdog);

	if (readl(dev->regs + REG_STATUS) & STATUS_COLGADO) {
		dev->fallos++;
		schedule_work(&dev->reset_work);   /* el trabajo pesado, diferido */
	}
	mod_timer(&dev->watchdog, jiffies + HZ);   /* rearmar para el proximo segundo */
}

static void dev_init_timer(struct mi_dispositivo *dev)
{
	timer_setup(&dev->watchdog, watchdog_fn, 0);
}
