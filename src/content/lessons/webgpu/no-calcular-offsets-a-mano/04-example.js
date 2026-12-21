const Camara = medir({ struct: [
  ['vista',      'mat4x4f'],
  ['proyeccion', 'mat4x4f'],
  ['viewProj',   'mat4x4f'],
  ['posicion',   'vec3f'],
  ['tiempo',     'f32'],
]}, 'uniform');

console.log(Camara.size);                  // 208
console.log(Camara.campos.posicion.offset); // 192
