func esComparable(_ x: Any) -> Bool { x is any Equatable }

esComparable([1, 2])                 // true
esComparable([{ () -> Void in }])    // false, la condicion no se cumple
