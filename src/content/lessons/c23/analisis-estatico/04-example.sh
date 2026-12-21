meson setup build            # escribe build/compile_commands.json
cmake -B build -DCMAKE_EXPORT_COMPILE_COMMANDS=ON
bear -- make                 # para makefiles escritos a mano
