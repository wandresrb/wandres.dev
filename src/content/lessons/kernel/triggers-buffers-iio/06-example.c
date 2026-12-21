        indio_dev->modes = INDIO_DIRECT_MODE | INDIO_BUFFER_TRIGGERED;

        ret = devm_iio_triggered_buffer_setup(&client->dev, indio_dev,
                                              iio_pollfunc_store_time,
                                              accel_trigger_handler, NULL);
        if (ret)
                return dev_err_probe(&client->dev, ret, "sin buffer\n");

        return devm_iio_device_register(&client->dev, indio_dev);
