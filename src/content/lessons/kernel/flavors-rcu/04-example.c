#include <linux/hashtable.h>
#include <linux/rculist.h>
#include <linux/slab.h>
#include <linux/spinlock.h>

struct entrada {
	u32 clave;
	int valor;
	struct hlist_node nodo;
	struct rcu_head rcu;
};

static DEFINE_HASHTABLE(tabla, 8);
static DEFINE_SPINLOCK(tabla_lock);     /* solo serializa escritores */

/* Lectura: camino caliente, sin bloqueo, escala lineal */
static int cache_buscar(u32 clave, int *out)
{
	struct entrada *e;

	rcu_read_lock();
	hash_for_each_possible_rcu(tabla, e, nodo, clave) {
		if (e->clave == clave) {
			*out = READ_ONCE(e->valor);
			rcu_read_unlock();
			return 0;
		}
	}
	rcu_read_unlock();
	return -ENOENT;
}

/* Insercion: rara, serializada por spinlock */
static int cache_insertar(u32 clave, int valor)
{
	struct entrada *e = kmalloc(sizeof(*e), GFP_KERNEL);

	if (!e)
		return -ENOMEM;
	e->clave = clave;
	e->valor = valor;

	spin_lock(&tabla_lock);
	hash_add_rcu(tabla, &e->nodo, clave);
	spin_unlock(&tabla_lock);
	return 0;
}

/* Borrado: desenlaza y difiere la liberacion un grace period */
static int cache_borrar(u32 clave)
{
	struct entrada *e;

	spin_lock(&tabla_lock);
	hash_for_each_possible(tabla, e, nodo, clave) {
		if (e->clave == clave) {
			hash_del_rcu(&e->nodo);
			spin_unlock(&tabla_lock);
			kfree_rcu(e, rcu);      /* libera tras el grace period */
			return 0;
		}
	}
	spin_unlock(&tabla_lock);
	return -ENOENT;
}
