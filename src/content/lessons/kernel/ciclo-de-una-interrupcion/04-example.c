static irqreturn_t mi_handler(int irq, void *dev_id);

static int mi_probe(struct platform_device *pdev)
{
	struct mi_dispositivo *dev;
	int irq, ret;

	dev = devm_kzalloc(&pdev->dev, sizeof(*dev), GFP_KERNEL);
	if (!dev)
		return -ENOMEM;

	irq = platform_get_irq(pdev, 0);       /* la línea, desde el Device Tree */
	if (irq < 0)
		return irq;

	ret = devm_request_irq(&pdev->dev, irq, mi_handler,
			       IRQF_SHARED, "mi-dispositivo", dev);
	if (ret)
		return dev_err_probe(&pdev->dev, ret, "no pude pedir la IRQ %d\n", irq);

	platform_set_drvdata(pdev, dev);
	return 0;
}
