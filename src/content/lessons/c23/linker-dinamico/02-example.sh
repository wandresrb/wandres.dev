readelf -l ./prog | grep interpreter    # que interprete pide el binario
readelf -d ./prog                       # NEEDED, RUNPATH, INIT_ARRAY, FLAGS
ldd ./prog                              # grafo de dependencias ya resuelto
LD_DEBUG=libs,reloc ./prog              # traza del enlazador dinamico paso a paso
