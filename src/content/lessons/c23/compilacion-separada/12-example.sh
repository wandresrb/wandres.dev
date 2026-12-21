for src in main.c parser.c util.c; do
    obj="${src%.c}.o"
    if [ ! -f "$obj" ] || [ "$src" -nt "$obj" ]; then
        echo "recompilando $src"
        gcc -std=c23 -MMD -MP -c "$src" -o "$obj"
    fi
done
gcc main.o parser.o util.o -o prog
