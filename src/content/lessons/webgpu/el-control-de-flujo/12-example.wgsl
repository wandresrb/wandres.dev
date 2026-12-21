var color : vec3f;
switch (tipoMaterial) {
  case 0u: {
    color = vec3f(1.0, 0.0, 0.0);
  }
  case 1u, 2u: {          // dos valores, un cuerpo
    color = vec3f(0.0, 1.0, 0.0);
  }
  default: {
    color = vec3f(0.5);
  }
}
