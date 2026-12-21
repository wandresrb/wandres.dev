printk(KERN_ERR   "algo falló: %d\n", err);   // error
printk(KERN_WARNING "aviso\n");
printk(KERN_INFO  "información\n");
printk(KERN_DEBUG "detalle de depuración\n");

// atajos modernos, preferidos:
pr_info("cargado\n");
pr_err("falló: %d\n", err);
