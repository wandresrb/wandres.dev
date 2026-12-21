let texto: String? = "hola"
let mayus = texto?.uppercased()    // "HOLA" (o nil si texto fuera nil)
let largo = texto?.count ?? 0      // 4, o 0 si fuera nil
