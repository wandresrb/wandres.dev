# el mejor modo si tu proyecto enlaza con LTO: mapa sin colisiones
export CC=afl-clang-lto CXX=afl-clang-lto++
export AFL_LLVM_LAF_ALL=1          # parte comparaciones grandes en pequenas

meson setup build-fuzz && ninja -C build-fuzz
