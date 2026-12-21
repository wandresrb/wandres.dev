cc hello.c -o hello $(pkg-config fuse3 --cflags --libs)

mkdir -p /tmp/pt
./hello /tmp/pt            # lanza el daemon y monta en /tmp/pt

cat /tmp/pt/hola          # -> hola desde userspace
ls  /tmp/pt               # -> hola

fusermount3 -u /tmp/pt    # desmonta sin privilegios de root
