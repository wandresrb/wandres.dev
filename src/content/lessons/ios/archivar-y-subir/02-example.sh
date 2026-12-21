# Archivar de forma reproducible, sin depender del estado de la interfaz.
xcodebuild archive \
  -scheme MiApp \
  -configuration Release \
  -destination 'generic/platform=iOS' \
  -archivePath build/MiApp.xcarchive

# Exportar el paquete distribuible segun las opciones declaradas.
xcodebuild -exportArchive \
  -archivePath build/MiApp.xcarchive \
  -exportOptionsPlist ExportOptions.plist \
  -exportPath build/export
