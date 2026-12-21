mkdir -p build/meson-info
c++ -std=c++23 -c motor.cpp -o build/motor.o
c++ -std=c++23 -c formato.cpp -o build/formato.o
ar rcs build/libmotor.a build/motor.o build/formato.o
c++ -std=c++23 session.cpp build/libmotor.a -o build/session
cat > build/meson-info/intro-targets.json <<EOF
[{"name": "motor", "id": "motor@sta", "type": "static library", "defined_in": "$PWD/meson.build", "filename": ["$PWD/build/libmotor.a"], "build_by_default": true, "target_sources": [{"language": "cpp", "compiler": ["c++"], "parameters": ["-std=c++23"], "sources": ["$PWD/motor.cpp", "$PWD/formato.cpp"], "generated_sources": []}, {"linker": ["c++"], "parameters": []}], "subproject": null, "installed": false},
 {"name": "session", "id": "session@exe", "type": "executable", "defined_in": "$PWD/meson.build", "filename": ["$PWD/build/session"], "build_by_default": true, "target_sources": [{"language": "cpp", "compiler": ["c++"], "parameters": ["-std=c++23"], "sources": ["$PWD/session.cpp"], "generated_sources": []}, {"linker": ["c++"], "parameters": []}], "subproject": null, "installed": false},
 {"name": "herramienta", "id": "herramienta@exe", "type": "executable", "defined_in": "$PWD/meson.build", "filename": ["$PWD/build/herramienta"], "build_by_default": false, "target_sources": [{"language": "cpp", "compiler": ["c++"], "parameters": ["-std=c++23"], "sources": ["$PWD/herramienta.cpp"], "generated_sources": []}, {"linker": ["c++"], "parameters": []}], "subproject": null, "installed": false}]
EOF
