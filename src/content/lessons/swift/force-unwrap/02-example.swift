// esto...
let n = texto!

// ...significa esto
let n: String
switch texto {
case .some(let x): n = x
case .none: fatalError("Unexpectedly found nil while unwrapping an Optional value")
}
