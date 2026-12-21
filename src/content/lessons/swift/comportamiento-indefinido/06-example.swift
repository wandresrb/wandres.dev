struct Cabecera { let bandera: Bool; let sello: Int64 }

print(MemoryLayout<Cabecera>.size)        // 9: un byte mas ocho
print(MemoryLayout<Cabecera>.alignment)   // 8: la del campo mas exigente
print(MemoryLayout<Cabecera>.stride)      // 16: nueve redondeado al multiplo de ocho
