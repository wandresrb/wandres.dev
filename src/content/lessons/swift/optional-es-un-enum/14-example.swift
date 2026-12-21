MemoryLayout<Int>.size       // 8
MemoryLayout<Int?>.size      // 9: un Int usa los 64 bits, hace falta etiqueta aparte
MemoryLayout<Bool>.size      // 1
MemoryLayout<Bool?>.size     // 1: a un Bool le sobran valores, la etiqueta cabe dentro
MemoryLayout<String?>.size   // igual que String: aprovecha bits libres del buffer
