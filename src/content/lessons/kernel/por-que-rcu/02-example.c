#include <linux/rwlock.h>

struct config {
	int valor;
	/* ... */
};

static struct config *cfg;
static DEFINE_RWLOCK(cfg_lock);

static int leer_valor(void)
{
	int v;

	read_lock(&cfg_lock);      /* escribe en la palabra del lock */
	v = cfg->valor;            /* la seccion critica real */
	read_unlock(&cfg_lock);    /* vuelve a escribir en ella */
	return v;
}
