cmake -S . -B build -DCMAKE_EXPORT_COMPILE_COMMANDS=ON
# enlaza el json a la raíz para que clangd lo encuentre
ln -s build/compile_commands.json .
