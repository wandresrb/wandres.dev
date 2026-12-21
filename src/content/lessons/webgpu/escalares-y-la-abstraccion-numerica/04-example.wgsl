let a : f32 = 1;        // el 1 abstracto se materializa como f32
let b : u32 = 7;        // el mismo 1 abstracto vale como u32
let c = 1;              // sin contexto: se materializa a i32
let d = 1.5;            // sin contexto: f32
let e = vec3f(0);       // vec3f(0.0, 0.0, 0.0)
let g = 4 / 3;          // aritmetica entera abstracta: vale 1, tipo i32
let h : f32 = 4.0 / 3;  // el 3 se materializa como flotante: 1.3333333
