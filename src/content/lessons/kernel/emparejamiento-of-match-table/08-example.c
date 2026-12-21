struct acme_config {
	unsigned int	fifo_depth;
	bool		tiene_dma;
};

static const struct acme_config cfg_9000 = { .fifo_depth = 16, .tiene_dma = false };
static const struct acme_config cfg_9100 = { .fifo_depth = 64, .tiene_dma = true  };

static const struct of_device_id acme_of_match[] = {
	{ .compatible = "acme,uart-9000", .data = &cfg_9000 },
	{ .compatible = "acme,uart-9100", .data = &cfg_9100 },
	{ }
};
MODULE_DEVICE_TABLE(of, acme_of_match);

static int acme_probe(struct platform_device *pdev)
{
	const struct acme_config *cfg;

	cfg = of_device_get_match_data(&pdev->dev);   /* el .data de la entrada que caso */
	if (!cfg)
		return -ENODEV;

	dev_info(&pdev->dev, "fifo de %u entradas, dma=%d\n",
		 cfg->fifo_depth, cfg->tiene_dma);
	return 0;
}
