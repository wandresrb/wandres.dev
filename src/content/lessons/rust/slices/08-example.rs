let v = [10, 20, 30, 40, 50];
let (izq, der) = v.split_at(2);   // (&[10, 20], &[30, 40, 50]) en un solo corte
let primero = v.first();           // Option<&i32>: Some(&10)
let ultimo = v.last();             // Option<&i32>: Some(&50)
for _par in v.windows(2) {}        // ventanas solapadas de 2: [10,20],[20,30]...
for _trozo in v.chunks(2) {}       // trozos disjuntos de 2: [10,20],[30,40],[50]
