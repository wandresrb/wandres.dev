#include <linux/spi/spi.h>
#include <linux/mod_devicetable.h>
#include <linux/module.h>

#define AD7292_RD  0x80              /* bit alto del byte de comando: lectura */

struct ad7292 {
	struct spi_device *spi;
};

static int ad7292_probe(struct spi_device *spi)
{
	struct ad7292 *st;
	int ret;

	st = devm_kzalloc(&spi->dev, sizeof(*st), GFP_KERNEL);
	if (!st)
		return -ENOMEM;
	st->spi = spi;
	spi_set_drvdata(spi, st);

	spi->mode = SPI_MODE_0;          /* CPOL=0, CPHA=0 */
	spi->bits_per_word = 8;
	spi->max_speed_hz = 20 * 1000 * 1000;
	ret = spi_setup(spi);            /* valida contra las capacidades del controlador */
	if (ret)
		return dev_err_probe(&spi->dev, ret, "spi_setup fallo\n");

	return 0;
}
