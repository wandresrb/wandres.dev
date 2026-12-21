@inline(__always) func clamp(_ v: Int, _ lo: Int, _ hi: Int) -> Int {
    min(max(v, lo), hi)
}

@inline(never) func fronteraDeMedicion(_ x: Int) -> Int { x &* 3 }
