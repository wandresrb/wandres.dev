static int probe(struct platform_device *pdev)
{
	struct estado *e = kzalloc(sizeof(*e), GFP_KERNEL);
	if (!e)
		return -ENOMEM;

	e->regs = ioremap(base, len);
	if (!e->regs)
		goto err_regs;

	e->irq = pedir_irq(pdev, e);
	if (e->irq < 0)
		goto err_irq;

	return 0;

err_irq:
	iounmap(e->regs);      /* deshacer el ioremap */
err_regs:
	kfree(e);              /* deshacer el kzalloc */
	return -EIO;
}
