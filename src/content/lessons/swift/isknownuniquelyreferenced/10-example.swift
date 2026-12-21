var v = Array(repeating: 0, count: 1_000_000)
for i in v.indices {
    v[i] = i          // con -O: una comprobacion de unicidad, no un millon
}
