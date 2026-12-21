int preparar(size_t tam, u8 **out) {
    int ret;
    u8 *buf;
    if (tam == 0)            { ret = -EINVAL; goto err; }
    buf = kmalloc(tam, GFP_KERNEL);
    if (!buf)                { ret = -ENOMEM; goto err; }
    /* ... mas pasos, mas etiquetas ... */
    *out = buf;
    return 0;
err:
    return ret;
}
