// El experimento tambien es un evento: sin exposicion registrada no hay analisis
struct Exposicion {
    let experimento: String
    let variante: String
    let momento: Date
}

func variante(para experimento: Experimento) -> Variante {
    let asignada = asignador.variante(de: experimento, semilla: identificadorSeudonimo)
    analitica.registrar(.expuesto(experimento: experimento.nombre,
                                  variante: asignada.nombre))
    return asignada
}
