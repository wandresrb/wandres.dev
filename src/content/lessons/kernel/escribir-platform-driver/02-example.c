#include <linux/module.h>
#include <linux/platform_device.h>
#include <linux/mod_devicetable.h>

static const struct of_device_id acme_of_match[] = {
	{ .compatible = "acme,uart-9000" },
	{ /* centinela */ }
};
MODULE_DEVICE_TABLE(of, acme_of_match);

static struct platform_driver acme_driver = {
	.probe  = acme_probe,
	.remove = acme_remove,           /* en 7.x devuelve void, no int */
	.driver = {
		.name           = "acme-uart",
		.of_match_table = acme_of_match,
	},
};
module_platform_driver(acme_driver);

MODULE_LICENSE("GPL");
