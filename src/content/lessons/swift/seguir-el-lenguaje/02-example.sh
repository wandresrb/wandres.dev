# Instalar una instantanea de desarrollo y usarla solo aqui
swiftly install main-snapshot
swiftly use main-snapshot

# Comprobar que estas donde crees
swift --version

# Compilar activando una funcionalidad en discusion
swift build -Xswiftc -enable-experimental-feature -Xswiftc NombreDeLaFuncionalidad
