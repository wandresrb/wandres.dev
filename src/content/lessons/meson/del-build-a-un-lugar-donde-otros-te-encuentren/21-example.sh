meson setup build --prefix=/usr
meson compile -C build
meson install -C build --destdir /tmp/paquete
