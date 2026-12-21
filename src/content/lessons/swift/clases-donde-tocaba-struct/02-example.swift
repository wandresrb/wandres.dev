final class Filtro {
    var texto = ""
    var soloActivos = false
}

func aplicarPresetSemanal(_ f: Filtro) -> [Registro] {
    f.soloActivos = true            // "temporal", para este calculo
    return consultar(con: f)
}

let miFiltro = Filtro()
let semana = aplicarPresetSemanal(miFiltro)
// miFiltro.soloActivos ahora vale true. Nadie lo escribio a proposito.
