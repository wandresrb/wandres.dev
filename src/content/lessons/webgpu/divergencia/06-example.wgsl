// Con rama: el compilador probablemente ya lo convierte, pero no siempre.
var color: vec3f;
if (t > 0.5) { color = a; } else { color = b; }

// Sin rama, explicito:
let color = select(b, a, t > 0.5);
