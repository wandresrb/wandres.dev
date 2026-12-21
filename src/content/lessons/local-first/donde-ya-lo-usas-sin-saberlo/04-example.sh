# La clave lo cubre todo, incluidas las dependencias, y por eso se comparte
bazel build //app --remote_cache=grpc://cache.interno:9092
nix build .#app          # la ruta de salida contiene el resumen de las entradas
ls /nix/store            # cada directorio esta nombrado por su clave completa
