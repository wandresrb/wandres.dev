let a = textureSample(capas, smp, entrada.uv, indiceA);
let b = textureSample(capas, smp, entrada.uv, indiceB);
let color = mix(a, b, factor);
