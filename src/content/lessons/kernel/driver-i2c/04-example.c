static const struct i2c_device_id tmp117_id[] = {
	{ "tmp117" },
	{ }
};
MODULE_DEVICE_TABLE(i2c, tmp117_id);

static const struct of_device_id tmp117_of_match[] = {
	{ .compatible = "ti,tmp117" },
	{ }
};
MODULE_DEVICE_TABLE(of, tmp117_of_match);

static struct i2c_driver tmp117_driver = {
	.driver = {
		.name = "tmp117",
		.of_match_table = tmp117_of_match,
	},
	.probe    = tmp117_probe,
	.remove   = tmp117_remove,
	.id_table = tmp117_id,
};
module_i2c_driver(tmp117_driver);

MODULE_DESCRIPTION("Driver minimo del sensor TMP117 por I2C");
MODULE_LICENSE("GPL");
