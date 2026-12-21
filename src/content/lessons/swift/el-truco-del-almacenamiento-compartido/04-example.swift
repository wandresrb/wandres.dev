var a = [10, 20, 30]
var b = a

a.withUnsafeBufferPointer { print($0.baseAddress!) } // 0x600000c0dc00
b.withUnsafeBufferPointer { print($0.baseAddress!) } // 0x600000c0dc00 — el mismo

b.append(40)
b.withUnsafeBufferPointer { print($0.baseAddress!) } // 0x600000c0e480 — otro
