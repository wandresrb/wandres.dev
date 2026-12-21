# ExportOptions.plist en forma legible: cada clave es una decision de distribucion.
plutil -p ExportOptions.plist

# Comprobar que los simbolos existen antes de necesitarlos.
ls build/MiApp.xcarchive/dSYMs
dwarfdump --uuid build/MiApp.xcarchive/dSYMs/MiApp.app.dSYM
