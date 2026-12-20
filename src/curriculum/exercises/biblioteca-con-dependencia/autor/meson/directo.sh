mkdir -p build/meson-info
c++ -std=c++23 -Iinclude -c src/motor.cpp -o build/motor.o
ar rcs build/libmotor.a build/motor.o
c++ -std=c++23 -Iinclude -DMOTOR_API=2 session.cpp build/libmotor.a -o build/session
cat > build/meson-info/intro-targets.json <<EOF
[{"name": "motor", "id": "motor@sta", "type": "static library", "defined_in": "$PWD/meson.build", "filename": ["$PWD/build/libmotor.a"], "build_by_default": true, "target_sources": [{"language": "cpp", "compiler": ["c++"], "parameters": ["-std=c++23"], "sources": ["$PWD/src/motor.cpp"], "generated_sources": []}, {"linker": ["c++"], "parameters": []}], "subproject": null, "installed": false},
 {"name": "session", "id": "session@exe", "type": "executable", "defined_in": "$PWD/meson.build", "filename": ["$PWD/build/session"], "build_by_default": true, "target_sources": [{"language": "cpp", "compiler": ["c++"], "parameters": ["-std=c++23"], "sources": ["$PWD/session.cpp"], "generated_sources": []}, {"linker": ["c++"], "parameters": []}], "subproject": null, "installed": false}]
EOF
cat > build/meson-info/intro-buildoptions.json <<EOF
[{"name": "buildtype", "value": "debug", "section": "core", "machine": "any", "choices": ["plain", "debug"], "type": "combo", "description": "x"},
 {"name": "default_library", "value": "static", "section": "core", "machine": "any", "choices": ["shared", "static", "both"], "type": "combo", "description": "Default library type"},
 {"name": "cpp_args", "value": [], "section": "compiler", "machine": "host", "type": "array", "description": "y"}]
EOF
