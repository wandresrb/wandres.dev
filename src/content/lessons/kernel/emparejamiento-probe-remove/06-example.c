static const struct of_device_id mi_of_match[] = {
	{ .compatible = "acme,widget-v2" },
	{ }
};
MODULE_DEVICE_TABLE(of, mi_of_match);   /* deja que udev autocargue el modulo */

static int mi_probe(struct platform_device *pdev)
{
	struct mi_dev *d;

	d = devm_kzalloc(&pdev->dev, sizeof(*d), GFP_KERNEL);
	if (!d)
		return -ENOMEM;

	d->regs = devm_platform_ioremap_resource(pdev, 0);
	if (IS_ERR(d->regs))
		return PTR_ERR(d->regs);

	platform_set_drvdata(pdev, d);
	dev_info(&pdev->dev, "enlazado a %pOF\n", pdev->dev.of_node);
	return 0;
}

static void mi_remove(struct platform_device *pdev)
{
	/* nada que liberar: los recursos devm_ se deshacen automaticamente */
}

static struct platform_driver mi_driver = {
	.probe  = mi_probe,
	.remove = mi_remove,
	.driver = {
		.name		= "mi-widget",
		.of_match_table	= mi_of_match,
	},
};
module_platform_driver(mi_driver);
