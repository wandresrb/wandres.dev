# El paquete local vive junto al proyecto y se referencia como dependencia local
MiApp/
  MiApp.xcodeproj          # objetivo de app: delgado, solo arranque
  MiAppKit/                # un unico paquete
    Package.swift          # aqui viven los 40 objetivos
    Sources/PerfilFeature/
    Sources/AjustesFeature/
    Sources/APIClient/     # interfaz
    Sources/APIClientLive/ # implementacion
