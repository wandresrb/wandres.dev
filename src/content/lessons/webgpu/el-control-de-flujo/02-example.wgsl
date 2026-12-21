if intensidad > 1.0 {
  color = color / intensidad;
} else if intensidad > 0.0 {
  color = color * intensidad;
} else {
  color = vec3f(0.0);
}
