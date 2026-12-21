static const struct iio_info tmp_info = {
        .read_raw = tmp_read_raw,
};

static int tmp_probe(struct i2c_client *client)
{
        struct iio_dev *indio_dev;
        struct tmp_state *st;

        indio_dev = devm_iio_device_alloc(&client->dev, sizeof(*st));
        if (!indio_dev)
                return -ENOMEM;

        st = iio_priv(indio_dev);
        st->client = client;
        mutex_init(&st->lock);

        indio_dev->name         = "tmp_sensor";
        indio_dev->modes        = INDIO_DIRECT_MODE;
        indio_dev->info         = &tmp_info;
        indio_dev->channels     = tmp_channels;
        indio_dev->num_channels = ARRAY_SIZE(tmp_channels);

        return devm_iio_device_register(&client->dev, indio_dev);
}

static const struct of_device_id tmp_of_match[] = {
        { .compatible = "myvendor,tmp-sensor" },
        { }
};
MODULE_DEVICE_TABLE(of, tmp_of_match);

static struct i2c_driver tmp_driver = {
        .driver = {
                .name           = "tmp_sensor",
                .of_match_table = tmp_of_match,
        },
        .probe = tmp_probe,
};
module_i2c_driver(tmp_driver);
