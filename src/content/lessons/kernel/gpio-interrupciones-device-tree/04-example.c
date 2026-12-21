#include <linux/gpio/consumer.h>
#include <linux/interrupt.h>
#include <linux/platform_device.h>

struct button {
        struct device    *dev;
        struct gpio_desc *gpiod;
};

static irqreturn_t button_isr(int irq, void *data)
{
        struct button *b = data;
        /* contexto con hilo: podemos dormir, asi que usamos la variante cansleep */
        int pressed = gpiod_get_value_cansleep(b->gpiod);

        dev_info(b->dev, "boton %s\n", pressed ? "pulsado" : "soltado");
        return IRQ_HANDLED;
}

static int button_probe(struct platform_device *pdev)
{
        struct device *dev = &pdev->dev;
        struct button *b;
        int irq, ret;

        b = devm_kzalloc(dev, sizeof(*b), GFP_KERNEL);
        if (!b)
                return -ENOMEM;
        b->dev = dev;

        /* "trigger-gpios" en el DT -> con_id "trigger", como entrada */
        b->gpiod = devm_gpiod_get(dev, "trigger", GPIOD_IN);
        if (IS_ERR(b->gpiod))
                return dev_err_probe(dev, PTR_ERR(b->gpiod), "sin GPIO\n");

        /* antirrebote por hardware si el controlador lo soporta */
        gpiod_set_debounce(b->gpiod, 50000);   /* 50 ms en microsegundos */

        irq = gpiod_to_irq(b->gpiod);
        if (irq < 0)
                return dev_err_probe(dev, irq, "la linea no genera IRQ\n");

        ret = devm_request_threaded_irq(dev, irq, NULL, button_isr,
                                        IRQF_TRIGGER_FALLING | IRQF_ONESHOT,
                                        "mybutton", b);
        if (ret)
                return dev_err_probe(dev, ret, "no pude pedir la IRQ\n");

        return 0;
}
