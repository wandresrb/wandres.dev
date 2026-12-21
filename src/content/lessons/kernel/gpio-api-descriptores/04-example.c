#include <linux/gpio/consumer.h>
#include <linux/platform_device.h>
#include <linux/property.h>

struct led_priv {
        struct gpio_desc *status;
};

static int led_probe(struct platform_device *pdev)
{
        struct device *dev = &pdev->dev;
        struct led_priv *priv;

        priv = devm_kzalloc(dev, sizeof(*priv), GFP_KERNEL);
        if (!priv)
                return -ENOMEM;

        /* "status-gpios" en el device tree se resuelve al con_id "status" */
        priv->status = devm_gpiod_get(dev, "status", GPIOD_OUT_LOW);
        if (IS_ERR(priv->status))
                return dev_err_probe(dev, PTR_ERR(priv->status),
                                     "no se pudo reservar el GPIO status\n");

        gpiod_set_value(priv->status, 1);   /* enciende, respetando la polaridad */
        platform_set_drvdata(pdev, priv);
        return 0;
}
