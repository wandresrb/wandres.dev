let p = UnsafeMutablePointer<Int>.allocate(capacity: 3)
p.initialize(repeating: 0, count: 3)

p.pointee = 10           // el primer elemento
p[1] = 20                // subindice, igual que advanced(by: 1).pointee
(p + 2).pointee = 30     // la aritmetica avanza en unidades de stride, no de bytes

print(p[0], p[1], p[2])  // 10 20 30
p.deinitialize(count: 3)
p.deallocate()
