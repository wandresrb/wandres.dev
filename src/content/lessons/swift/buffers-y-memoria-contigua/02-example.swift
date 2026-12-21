let almacen = UnsafeMutablePointer<Int>.allocate(capacity: 4)
almacen.initialize(repeating: 7, count: 4)

let vista = UnsafeBufferPointer(start: almacen, count: 4)
print(vista.count, vista.startIndex, vista.endIndex)   // 4 0 4
print(vista.reduce(0, +))                              // 28
print(vista.map { $0 * 2 })                            // [14, 14, 14, 14]

almacen.deinitialize(count: 4)
almacen.deallocate()
