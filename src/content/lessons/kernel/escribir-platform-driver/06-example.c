static void acme_remove(struct platform_device *pdev)
{
	struct acme_priv *priv = platform_get_drvdata(pdev);

	writel(0, priv->base + ACME_CTRL);   /* silenciar el hardware */
	/* no hay free, no hay iounmap, no hay free_irq: devm lo hace solo */
}
