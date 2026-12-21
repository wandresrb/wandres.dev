// una secuencia de un solo uso: al iterarla, la consume
var lineas = AnyIterator { readLine() }
let primeras = Array(AnySequence { lineas })
