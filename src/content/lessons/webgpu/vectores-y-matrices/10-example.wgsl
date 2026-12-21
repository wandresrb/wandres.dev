let m : mat4x4f = camara.proyeccion * camara.vista;   // producto de matrices
let p : vec4f   = m * vec4f(posicion, 1.0);           // matriz por vector columna
let q : vec4f   = vec4f(posicion, 1.0) * m;           // vector fila por matriz: la traspuesta
let s : mat4x4f = m * 0.5;                            // escalar, componente a componente
