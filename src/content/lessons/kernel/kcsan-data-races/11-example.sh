# excluir un fichero, o un Makefile entero
KCSAN_SANITIZE_archivo.o := n
KCSAN_SANITIZE := n

# en caliente: silenciar por funcion, o pausar del todo
echo '!funcion_ruidosa' > /sys/kernel/debug/kcsan
echo off > /sys/kernel/debug/kcsan
