struct Ajustes {
    @Acotado(0...10) var volumen = 5
    @Acotado(0...100) var brillo = 80
}

var a = Ajustes()
a.volumen = 99
print(a.volumen)   // 10, acotado sin que Ajustes sepa nada
