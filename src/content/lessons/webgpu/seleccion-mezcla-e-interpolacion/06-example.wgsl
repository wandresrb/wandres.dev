let a = vec3f(1.0, 2.0, 3.0);
let b = vec3f(9.0, 9.0, 9.0);
let m = vec3<bool>(true, false, true);
let r = select(a, b, m);        // vec3f(9.0, 2.0, 9.0)
