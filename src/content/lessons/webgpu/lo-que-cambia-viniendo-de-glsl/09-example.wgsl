let dentro = todosPositivos(v);

fn todosPositivos(v : vec3f) -> bool {
  return all(v > vec3f(0.0));    // v > vec3f(0.0) es vec3<bool>; all() lo reduce
}
