func combinar(_ a: inout Int, _ b: inout Int) { a += b }

var total = 10
// combinar(&total, &total)
// ERROR: inout arguments are not allowed to alias each other
