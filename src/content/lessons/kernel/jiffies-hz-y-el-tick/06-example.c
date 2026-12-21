#include <linux/jiffies.h>

unsigned long deadline = jiffies + 2 * HZ;   /* dentro de dos segundos */

while (dispositivo_ocupado(dev)) {
	if (time_after(jiffies, deadline)) {
		pr_warn("timeout esperando al dispositivo\n");
		return -ETIMEDOUT;
	}
	cpu_relax();
}
