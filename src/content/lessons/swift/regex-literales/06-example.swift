import RegexBuilder

let campo = Reference(Substring.self)

let patron = Regex {
  Anchor.startOfLine
  Capture(as: campo) { OneOrMore(.word) }
  "="
  TryCapture {
    OneOrMore(.digit)
    Optionally { "."; OneOrMore(.digit) }
  } transform: { Double($0) }
  ChoiceOf { "C"; "F"; "%" }
  Anchor.endOfLine
}
// Regex<(Substring, Substring, Double)>

if let m = "temp=21.5C".wholeMatch(of: patron) {
  print(m[campo], m.2 + 1)       // temp 22.5
}
