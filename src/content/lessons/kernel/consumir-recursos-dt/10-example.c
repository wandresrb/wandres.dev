#include <linux/clk.h>

struct clk *clk;
unsigned long rate;

clk = devm_clk_get_enabled(dev, NULL);   /* NULL: el primer/unico reloj del nodo */
if (IS_ERR(clk))
	return dev_err_probe(dev, PTR_ERR(clk), "no hay reloj\n");

rate = clk_get_rate(clk);                /* la frecuencia real, para calcular divisores */
dev_info(dev, "reloj a %lu Hz\n", rate);
