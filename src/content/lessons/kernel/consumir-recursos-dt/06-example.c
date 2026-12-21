void __iomem *base;
int irq, ret;

base = devm_platform_ioremap_resource(pdev, 0);   /* toma reg[0], mapea y reclama */
if (IS_ERR(base))
	return PTR_ERR(base);

irq = platform_get_irq(pdev, 0);                  /* traduce interrupts[0] a virq */
if (irq < 0)
	return irq;

ret = devm_request_irq(dev, irq, acme_isr, 0, dev_name(dev), priv);
if (ret)
	return dev_err_probe(dev, ret, "no pude solicitar la IRQ\n");
