let a = vec3f(1.0, 2.0, 3.0);
let b = vec3f(4.0, 5.0, 6.0);

let suma  = a + b;        // vec3f(5, 7, 9)
let prod  = a * b;        // vec3f(4, 10, 18)  <- NO es el producto escalar
let escal = a * 2.0;      // vec3f(2, 4, 6)
let punto = dot(a, b);    // 32.0, esto si es el producto escalar
let cruz  = cross(a, b);  // vec3f(-3, 6, -3)
