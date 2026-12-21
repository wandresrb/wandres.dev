// MIR simplificado de maximo (no es codigo que escribas)
fn maximo(_1: i32, _2: i32) -> i32 {
    let mut _0: i32;   // valor de retorno
    let mut _3: bool;  // temporal para la condicion

    bb0: {
        _3 = Gt(copy _1, copy _2);              // _3 = a > b
        switchInt(move _3) -> [0: bb2, otherwise: bb1];
    }
    bb1: { _0 = copy _1; goto -> bb3; }         // rama then
    bb2: { _0 = copy _2; goto -> bb3; }         // rama else
    bb3: { return; }                             // devuelve _0
}
