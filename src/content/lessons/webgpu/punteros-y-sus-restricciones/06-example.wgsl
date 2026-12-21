var v : vec3f;
var s : Material;
var a : array<f32, 8>;

let p1 = &v;              // legal: la variable entera
let p2 = &s.rugosidad;    // legal: un miembro
let p3 = &a[3];           // legal: un elemento

let valor = 1.0;
// let p4 = &valor;       // ERROR: un let no tiene direccion
// let p5 = &v.x;         // ERROR: los componentes de un vector no la tienen
