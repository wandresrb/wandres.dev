// modf separa parte entera y parte fraccionaria, conservando el signo.
let m = modf(-2.75);
// m.whole  = -2.0
// m.fract  = -0.75

// frexp separa mantisa y exponente: x = fract * 2^exp, con fract en [0.5, 1).
let f = frexp(12.0);
// f.fract = 0.75
// f.exp   = 4

// ldexp deshace lo anterior: fract * 2^exp
let x = ldexp(0.75, 4);   // 12.0
