let e = Envoltura { valor: 10 };
let (a, b) = e.combinar("diez");   // T = i32, U = &str
assert_eq!(a, 10);
assert_eq!(b, "diez");
