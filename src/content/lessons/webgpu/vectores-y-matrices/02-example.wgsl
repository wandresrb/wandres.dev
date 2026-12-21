let a = vec3f(1.0, 2.0, 3.0);     // componente a componente
let b = vec3f(0.5);               // difusion: 0.5, 0.5, 0.5
let c = vec4f(a, 1.0);            // concatenacion de un vec3 y un escalar
let d = vec4f(vec2f(1.0), vec2f(2.0));  // dos vec2
let e = vec3f(vec3i(1, 2, 3));    // conversion de tipo componente a componente
