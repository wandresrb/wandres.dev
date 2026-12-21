struct resource *res;
void __iomem *regs;

res  = platform_get_resource(pdev, IORESOURCE_MEM, 0);
regs = devm_ioremap_resource(&pdev->dev, res);  /* mapea y libera con el device */
if (IS_ERR(regs))
	return PTR_ERR(regs);
