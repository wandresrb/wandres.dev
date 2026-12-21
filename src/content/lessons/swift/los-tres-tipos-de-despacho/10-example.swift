let h = Hoja()
h.f()            // el tipo es exacto y Hoja es final: llamada directa

var b: Base = Hoja()
b.f()            // devirtualizable si el analisis de flujo no pierde la pista
