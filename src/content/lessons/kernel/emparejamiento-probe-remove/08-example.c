	d->clk = devm_clk_get(&pdev->dev, NULL);
	if (IS_ERR(d->clk))
		/* si el proveedor del reloj aun no existe, esto da -EPROBE_DEFER
		   y el core reintentara el probe cuando el reloj aparezca */
		return dev_err_probe(&pdev->dev, PTR_ERR(d->clk), "sin reloj todavia\n");
