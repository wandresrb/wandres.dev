func multiplicador(por factor: Int) -> (Int) -> Int {
  { n in n * factor }
}

let triple = multiplicador(por: 3)
triple(7)  // 21

func componer<A, B, C>(
  _ f: @escaping (A) -> B,
  _ g: @escaping (B) -> C
) -> (A) -> C {
  { a in g(f(a)) }
}
