let x: u8 = 3;
let b: bool = unsafe { std::mem::transmute(x) }; // UB: 3 no es un bool valido
if b { /* ... */ } else { /* ... */ }            // el compilador puede tomar
                                                  // cualquier rama, o ninguna
