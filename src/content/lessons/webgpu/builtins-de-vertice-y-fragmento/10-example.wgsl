let uv = frag.xy / vec2f(ajustes.tamanoPantalla);      // 0..1, origen arriba a la izquierda
let ndc = vec2f(uv.x * 2.0 - 1.0, 1.0 - uv.y * 2.0);   // -1..1, con la Y dada la vuelta
