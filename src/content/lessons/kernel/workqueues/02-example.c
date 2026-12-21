struct mi_dispositivo {
	struct work_struct trabajo;
	struct regmap     *regmap;
	struct mutex       lock;
};

static void mi_trabajo(struct work_struct *w)
{
	struct mi_dispositivo *dev = container_of(w, struct mi_dispositivo, trabajo);

	mutex_lock(&dev->lock);                  /* permitido: contexto de proceso */
	regmap_write(dev->regmap, REG_CFG, VAL); /* puede dormir por I2C o SPI */
	mutex_unlock(&dev->lock);
}

/* en probe: */   INIT_WORK(&dev->trabajo, mi_trabajo);

/* desde la mitad superior de la IRQ: */
static irqreturn_t mi_handler(int irq, void *dev_id)
{
	struct mi_dispositivo *dev = dev_id;

	schedule_work(&dev->trabajo);   /* difiere a un kworker y sale al instante */
	return IRQ_HANDLED;
}
