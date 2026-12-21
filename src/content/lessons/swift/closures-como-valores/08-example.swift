let nombres = ["Ada", "Grace", "Alan"]

nombres.sorted(by: { (a: String, b: String) -> Bool in return a < b })
nombres.sorted(by: { a, b in return a < b })
nombres.sorted(by: { a, b in a < b })
nombres.sorted(by: { $0 < $1 })
nombres.sorted(by: <)
