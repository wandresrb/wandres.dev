macro_rules! intercambia {
    ($a:expr, $b:expr) => {{
        let tmp = $a;   // este tmp es de la macro, invisible fuera
        $a = $b;
        $b = tmp;
    }};
}

let mut x = 1;
let mut tmp = 2;
intercambia!(x, tmp);      // funciona: el tmp interno no choca con el del usuario
assert_eq!((x, tmp), (2, 1));
