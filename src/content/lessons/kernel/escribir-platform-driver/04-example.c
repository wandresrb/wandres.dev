struct acme_priv {
	void __iomem	*base;    /* registros ya mapeados */
	int		irq;
};

static irqreturn_t acme_isr(int irq, void *data)
{
	struct acme_priv *priv = data;
	u32 st = readl(priv->base + ACME_STATUS);

	writel(st, priv->base + ACME_STATUS);   /* limpiar la fuente */
	return IRQ_HANDLED;
}

static int acme_probe(struct platform_device *pdev)
{
	struct device *dev = &pdev->dev;
	struct acme_priv *priv;
	struct resource *res;
	int ret;

	priv = devm_kzalloc(dev, sizeof(*priv), GFP_KERNEL);
	if (!priv)
		return -ENOMEM;

	/* 1. los registros: el recurso MEM numero 0 declarado para este device */
	res = platform_get_resource(pdev, IORESOURCE_MEM, 0);
	priv->base = devm_ioremap_resource(dev, res);
	if (IS_ERR(priv->base))
		return PTR_ERR(priv->base);   /* ioremap valida el res nulo */

	/* 2. la interrupcion: platform_get_irq ya imprime el error si falla */
	priv->irq = platform_get_irq(pdev, 0);
	if (priv->irq < 0)
		return priv->irq;

	ret = devm_request_irq(dev, priv->irq, acme_isr, 0,
			       dev_name(dev), priv);
	if (ret)
		return dev_err_probe(dev, ret, "no pude solicitar la IRQ\n");

	platform_set_drvdata(pdev, priv);   /* guardar el estado para remove */
	dev_info(dev, "dispositivo acme inicializado\n");
	return 0;
}
