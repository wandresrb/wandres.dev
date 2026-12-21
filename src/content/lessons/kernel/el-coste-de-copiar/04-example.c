/* En el lado del kernel, la ruta de 'read' termina copiando al usuario */
if (copy_to_user(ubuf, kaddr, len))   /* CPU: page cache -> espacio de usuario */
    return -EFAULT;
