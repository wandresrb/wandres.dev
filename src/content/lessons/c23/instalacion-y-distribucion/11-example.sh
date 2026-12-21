meson setup build-arm --cross-file cross/aarch64.ini
meson compile -C build-arm
meson test -C build-arm        # funciona si hay exe_wrapper
