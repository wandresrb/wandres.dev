struct dentry *dir = debugfs_create_dir("mimodulo", NULL);
debugfs_create_u32("errores", 0444, dir, &contador_errores);
