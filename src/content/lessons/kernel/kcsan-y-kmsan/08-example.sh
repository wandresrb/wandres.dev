# activarlos (por separado: son incompatibles entre si en un mismo kernel)
CONFIG_KASAN=y            # generic, out-of-bounds y use-after-free
CONFIG_KMSAN=y            # memoria no inicializada (requiere Clang)
CONFIG_KCSAN=y            # data races

# excluir un fichero problematico del sanitizer, por Makefile
KMSAN_SANITIZE_ruido.o := n
KCSAN_SANITIZE_ruido.o := n
KASAN_SANITIZE_ruido.o := n
