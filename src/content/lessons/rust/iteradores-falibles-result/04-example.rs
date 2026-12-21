// Semantica conceptual de FromIterator para Result
let mut acc = Vec::new();
for item in iter {
    match item {
        Ok(v) => acc.push(v),
        Err(e) => return Err(e), // corto-circuito: nada mas se procesa
    }
}
Ok(acc)
