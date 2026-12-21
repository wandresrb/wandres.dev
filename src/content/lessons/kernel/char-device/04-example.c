#include <linux/cdev.h>
#include <linux/fs.h>

static dev_t numero;              /* major+minor empaquetados */
static struct cdev mi_cdev;

static int __init driver_init(void)
{
	int ret = alloc_chrdev_region(&numero, 0, 1, "midispositivo");
	if (ret)
		return ret;

	cdev_init(&mi_cdev, &mis_fops);      /* conecta las operaciones */
	ret = cdev_add(&mi_cdev, numero, 1);
	if (ret)
		goto liberar_region;             /* patrón goto, nivel 11 */

	return 0;
liberar_region:
	unregister_chrdev_region(numero, 1);
	return ret;
}
