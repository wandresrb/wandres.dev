#include <linux/xarray.h>
DEFINE_XARRAY(mis_objetos);
xa_store(&mis_objetos, id, objeto, GFP_KERNEL);
void *obj = xa_load(&mis_objetos, id);
