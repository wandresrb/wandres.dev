#include <linux/iio/consumer.h>

struct fan_ctl {
        struct iio_channel *temp;   /* canal IIO de otro driver */
};

static int fan_probe(struct platform_device *pdev)
{
        struct fan_ctl *f = /* ... reservado con devm_kzalloc ... */;
        int millicelsius, ret;

        /* "ambient" enlaza con io-channel-names en el device tree */
        f->temp = devm_iio_channel_get(&pdev->dev, "ambient");
        if (IS_ERR(f->temp))
                return PTR_ERR(f->temp);

        /* magnitud ya convertida a la unidad estandar: milesimas de grado */
        ret = iio_read_channel_processed(f->temp, &milicelsius);
        if (ret < 0)
                return ret;

        dev_info(&pdev->dev, "temperatura ambiente: %d.%03d C\n",
                 milicelsius / 1000, milicelsius % 1000);
        return 0;
}
