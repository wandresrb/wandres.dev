let arista1 = b - a;
let arista2 = c - a;
let cruzado = cross(arista1, arista2);
let normal = normalize(cruzado);
let area = length(cruzado) * 0.5;
