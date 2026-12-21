bear -- make                  # genera compile_commands.json para un Makefile
meson setup build             # meson y cmake lo generan solos
ln -s build/compile_commands.json .
