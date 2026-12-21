meson dist -C build
meson dist -C build --formats xztar,gztar,zip
meson dist -C build --include-subprojects
meson dist -C build --no-tests             # rapido y desaconsejado
