readelf -l ./prog | grep -A1 INTERP    # el interprete que corre antes que tu
LD_DEBUG=bindings ./prog 2>&1 | head   # cada simbolo resuelto, uno por linea
