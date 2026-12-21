# Meson: lo genera siempre, en el directorio de build
meson setup build && ln -sf build/compile_commands.json .

# CMake
cmake -S . -B build -DCMAKE_EXPORT_COMPILE_COMMANDS=ON
ln -sf build/compile_commands.json .

# Make y cualquier otra cosa: bear intercepta las llamadas al compilador
bear -- make clean all
