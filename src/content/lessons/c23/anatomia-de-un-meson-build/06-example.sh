meson configure build                      # lista todas con su valor actual
meson configure build -Dwerror=false       # cambia una en caliente
meson setup build --wipe                   # reconfigura desde cero conservando los -D
