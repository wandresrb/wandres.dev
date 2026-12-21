/* delayed_work reintento; como campo de struct mi_dispositivo */
static void reintentar(struct work_struct *w)
{
	struct mi_dispositivo *dev = container_of(to_delayed_work(w),
						  struct mi_dispositivo, reintento);

	if (reconfig_hw(dev))            /* puede dormir por I2C o SPI */
		schedule_delayed_work(&dev->reintento, msecs_to_jiffies(500));
}

/* en probe: */   INIT_DELAYED_WORK(&dev->reintento, reintentar);
/* al fallar:  */ schedule_delayed_work(&dev->reintento, msecs_to_jiffies(500));
