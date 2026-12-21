meson setup build-arm --cross-file aarch64.ini
meson compile -C build-arm
meson test -C build-arm
