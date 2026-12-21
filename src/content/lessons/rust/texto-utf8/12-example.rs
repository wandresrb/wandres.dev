let bandera = "🇪🇸";                       // se ve como UN símbolo
println!("{}", bandera.chars().count());  // 2: son dos escalares regionales combinados

let ene = "n\u{0303}";                     // 'n' + tilde combinante: se ve como ñ
println!("{}", ene.chars().count());       // 2, pese a percibirse como una sola letra
