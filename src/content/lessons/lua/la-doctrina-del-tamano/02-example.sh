# el archivo que gobierna todas las decisiones dependientes de plataforma
grep -c '#define' src/luaconf.h
# compilar en modo de 32 bits, con enteros y flotantes mas pequenos
make all MYCFLAGS=-DLUA_32BITS
