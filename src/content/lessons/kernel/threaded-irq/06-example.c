/* solo hilo; ONESHOT mantiene la línea enmascarada hasta que el hilo acaba */
ret = devm_request_threaded_irq(&client->dev, client->irq,
				NULL, sensor_thread,
				IRQF_ONESHOT | IRQF_TRIGGER_FALLING,
				"mi-sensor", s);
if (ret)
	return dev_err_probe(&client->dev, ret, "no pude pedir la IRQ\n");
