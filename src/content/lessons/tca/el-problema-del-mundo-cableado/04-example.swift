// El mismo estado y la misma accion, dos resultados distintos
var a = State(); var b = State()
_ = reduce(into: &a, action: .guardarPulsado)
_ = reduce(into: &b, action: .guardarPulsado)
// a != b  --> la funcion no es una funcion
