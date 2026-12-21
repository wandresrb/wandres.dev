meson install -C build --dry-run                 # que haria, sin hacerlo
DESTDIR=/tmp/paquete meson install -C build      # instalacion escalonada
meson install -C build --tags devel              # solo headers y archivos de desarrollo
meson install -C build --only-changed            # no toca lo que ya esta al dia
