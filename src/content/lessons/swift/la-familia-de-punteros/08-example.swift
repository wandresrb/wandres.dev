var quiza: UnsafeMutablePointer<Int>? = nil
print(MemoryLayout.size(ofValue: quiza))   // 8 en 64 bits, sin bit extra de etiqueta
