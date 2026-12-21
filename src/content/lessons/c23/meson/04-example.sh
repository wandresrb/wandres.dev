meson setup build          # configura (una vez): crea el directorio build/
meson compile -C build     # compila (usa Ninja, rapidísimo)
./build/prog               # ejecuta
