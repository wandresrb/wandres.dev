protocol Figura { var area: Double { get } }

struct Circulo: Figura { let radio: Double; var area: Double { 3.14159 * radio * radio } }
struct Rect: Figura   { let l: Double;     var area: Double { l * l } }

var caja: any Figura = Circulo(radio: 2)   // dentro: un Circulo
caja = Rect(l: 3)                          // ahora: un Rect, misma variable
print(caja.area)                           // 9.0
