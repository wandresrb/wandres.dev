// Qué idioma está sirviendo realmente el paquete, útil en diagnósticos
let servido = Bundle.main.preferredLocalizations.first ?? "desconocido"
let disponibles = Bundle.main.localizations
