let v = [0, 1, 2, 3, 4];
let a = &v[1..4];  // [1, 2, 3]  longitud 4 - 1 = 3
let b = &v[..3];   // [0, 1, 2]  desde el principio
let c = &v[2..];   // [2, 3, 4]  hasta el final
let d = &v[..];    // [0, 1, 2, 3, 4]  la colección entera como slice
