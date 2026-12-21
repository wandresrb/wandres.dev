meson setup build                                        # para programar
meson setup build-ci -Dwerror=true -Db_sanitize=address,undefined
meson setup build-rel --buildtype=release -Db_lto=true
