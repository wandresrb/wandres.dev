enum SinCarga { case a, b, c }
MemoryLayout<SinCarga>.size            // 1

MemoryLayout<Bool>.size                // 1
MemoryLayout<Bool?>.size               // 1   gratis: usa un extra inhabitant

MemoryLayout<String>.size              // 16
MemoryLayout<String?>.size             // 16  gratis: String tiene huecos

MemoryLayout<Int>.size                 // 8
MemoryLayout<Int?>.size                // 9   Int ocupa TODOS sus patrones
MemoryLayout<Int?>.stride              // 16  la alineacion redondea

enum DosCargas { case entero(Int); case doble(Double) }
MemoryLayout<DosCargas>.size           // 9,  stride 16
