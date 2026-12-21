#include <linux/moduleparam.h>

static int veces = 1;                     // valor por defecto
module_param(veces, int, 0644);           // nombre, tipo, permisos
MODULE_PARM_DESC(veces, "Cuántas veces saludar");

static char *nombre = "mundo";
module_param(nombre, charp, 0644);
MODULE_PARM_DESC(nombre, "A quién saludar");
