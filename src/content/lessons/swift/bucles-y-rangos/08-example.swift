func categoria(_ nota: Int) -> String {
    switch nota {
    case 0..<5:   return "suspenso"
    case 5..<7:   return "aprobado"
    case 7..<9:   return "notable"
    case 9...10:  return "sobresaliente"
    default:      return "nota invalida"
    }
}
