# de func+offset/size a fichero:linea (necesita CONFIG_DEBUG_INFO)
scripts/faddr2line mi_modulo.ko mi_probe+0x2a/0x60
# -> mi_probe+0x2a/0x60:
#    mi_probe at /home/dev/mi_modulo.c:42

# lo mismo para el vmlinux y un simbolo del nucleo
scripts/faddr2line vmlinux really_probe+0xdb/0x380
