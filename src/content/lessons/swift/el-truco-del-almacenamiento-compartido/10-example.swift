var enorme = Array(0..<10_000_000)
let dosElementos = enorme[0..<2]   // retiene los diez millones
enorme = []                        // no libera nada mientras viva la rodaja
