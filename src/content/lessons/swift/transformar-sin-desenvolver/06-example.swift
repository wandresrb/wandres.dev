let entrada: String? = "42"

let dosCapas = entrada.map { Int($0) }        // Int?? : el Int? entra en otro Optional
let unaCapa  = entrada.flatMap { Int($0) }    // Int?  : aplanado
