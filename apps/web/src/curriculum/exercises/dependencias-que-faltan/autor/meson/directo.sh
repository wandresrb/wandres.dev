#!/bin/sh
set -e
mkdir -p build/meson-info
cat > build/meson-info/intro-dependencies.json <<'FIN'
[
  {
    "name": "threads",
    "type": "system",
    "version": "unknown",
    "compile_args": ["-pthread"],
    "link_args": ["-pthread"],
    "include_directories": [],
    "sources": [],
    "extra_files": [],
    "dependencies": [],
    "depends": [],
    "meson_variables": []
  }
]
FIN
c++ -std=c++23 -g -fsanitize=address,undefined -pthread -Isrc -Isubprojects/minilib/include src/session.cpp subprojects/minilib/src/minilib.cpp -o build/session
