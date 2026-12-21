nm -u --format=posix firmware.o | cut -d' ' -f1 | sort > simbolos.txt
diff -u simbolos-permitidos.txt simbolos.txt || exit 1
