# Todo aviso pasa a ser error: util en CI, doloroso al migrar.
kotlinc -Werror src/

# Activar comprobaciones y avisos de deprecacion de la siguiente version.
kotlinc -progressive src/
