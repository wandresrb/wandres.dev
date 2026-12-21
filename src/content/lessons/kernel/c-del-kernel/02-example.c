// userspace          →   kernel
printf("hola\n");      →   printk(KERN_INFO "hola\n");
malloc(size);          →   kmalloc(size, GFP_KERNEL);
free(p);               →   kfree(p);
strcpy / memcpy        →   strscpy / memcpy (versiones del kernel)
