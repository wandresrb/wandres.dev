#!/bin/sh
# ci_scripts/ci_post_clone.sh
set -e

# Herramientas que el proyecto necesita y que la imagen no trae.
brew install --quiet xcbeautify swiftlint

# Generar el fichero de configuracion que no vive en el repositorio.
cat > "$CI_PRIMARY_REPOSITORY_PATH/MiApp/Secretos.swift" <<EOF
enum Secretos {
    static let apiBase = "$API_BASE"
    static let clave = "$API_KEY"
}
EOF

echo "Preparado para el flujo $CI_WORKFLOW en la rama $CI_BRANCH"
