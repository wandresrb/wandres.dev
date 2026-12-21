let simple = /\d+/
// Regex<Substring>

let fecha = /(\d{4})-(\d{2})-(\d{2})/
// Regex<(Substring, Substring, Substring, Substring)>

let extendido = #/
  (?<anio>   \d{4} ) -
  (?<mes>    \d{2} ) -
  (?<dia>    \d{2} )
/#
// Regex<(Substring, anio: Substring, mes: Substring, dia: Substring)>

if let m = "2026-07-31".wholeMatch(of: extendido) {
  print(m.anio, m.mes, m.dia)     // 2026 07 31
}
