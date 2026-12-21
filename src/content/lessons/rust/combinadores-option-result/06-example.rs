fn mitad(n: i32) -> Option<i32> {
    if n % 2 == 0 { Some(n / 2) } else { None }
}

let anidado: Option<Option<i32>> = Some(8).map(mitad);   // Some(Some(4)) — feo
