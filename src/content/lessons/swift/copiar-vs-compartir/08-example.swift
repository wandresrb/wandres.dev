struct Ajuste     { var volumen = 5 }
final class AjusteRef { var volumen = 5 }

var lista = [Ajuste(), Ajuste()]
var copia = lista
copia[0].volumen = 10
print(lista[0].volumen)     // 5   ← copia profunda: el array y sus valores

var listaR = [AjusteRef(), AjusteRef()]
var copiaR = listaR
copiaR[0].volumen = 10
print(listaR[0].volumen)    // 10  ← el array se copió; los objetos no
