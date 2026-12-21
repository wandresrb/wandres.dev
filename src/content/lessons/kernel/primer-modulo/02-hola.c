#include <linux/module.h>
#include <linux/init.h>
#include <linux/kernel.h>

static int __init hola_init(void) {
    printk(KERN_INFO "hola: módulo cargado\n");
    return 0;            // 0 = éxito; negativo = fallo al cargar
}

static void __exit hola_exit(void) {
    printk(KERN_INFO "hola: módulo descargado\n");
}

module_init(hola_init);   // qué correr al cargar
module_exit(hola_exit);   // qué correr al descargar

MODULE_LICENSE("GPL");
MODULE_AUTHOR("William");
MODULE_DESCRIPTION("Mi primer módulo");
