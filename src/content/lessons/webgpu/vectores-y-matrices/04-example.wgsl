let v = vec4f(1.0, 2.0, 3.0, 4.0);
let s1 = v.x;        // f32
let s2 = v.wz;       // vec2f(4.0, 3.0)
let s3 = v.xxx;      // vec3f(1.0, 1.0, 1.0)
let s4 = v.bgra;     // vec4f(3.0, 2.0, 1.0, 4.0)
