// Mal: tres cadenas que ninguna lengua flexiva puede recomponer
let texto = traducir("Se han eliminado ") + "\(n)" + traducir(" elementos de ") + carpeta

// Bien: una sola frase con huecos, traducible como unidad
let texto = String(localized: "papelera.eliminados.\(n).de.\(carpeta)",
                   defaultValue: "Se han eliminado \(n) elementos de \(carpeta)",
                   comment: "Confirmación tras vaciar elementos de una carpeta")
