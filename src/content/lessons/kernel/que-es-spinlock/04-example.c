#include <linux/spinlock.h>

/* estático, inicializado en tiempo de compilación */
static DEFINE_SPINLOCK(mi_lock);

/* o embebido en tus datos, inicializado en runtime */
struct mi_dispositivo {
	spinlock_t       lock;
	u32              contador;
	struct list_head cola;
};

static void dev_setup(struct mi_dispositivo *dev)
{
	spin_lock_init(&dev->lock);
}
