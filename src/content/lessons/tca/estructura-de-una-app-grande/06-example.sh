# Dependencias externas, en arbol
swift package show-dependencies

# El paquete completo en JSON: objetivos, tipo y dependencias internas
swift package describe --type json

# El manifiesto evaluado, util para verificar ajustes por objetivo
swift package dump-package
