function instantanea(renderer) {
  return {
    geometrias: renderer.info.memory.geometries,
    texturas: renderer.info.memory.textures,
    programas: renderer.info.programs.length,
  };
}

// En consola, tras montar y desmontar la escena N veces:
console.table([instantanea(renderer)]);
