{
  scene: Group,          // la escena por defecto
  scenes: [ Group ],     // todas las escenas del fichero
  animations: [ AnimationClip ],
  cameras: [ Camera ],
  asset: { version, generator, copyright },
  parser: GLTFParser,    // acceso al JSON crudo y a la carga bajo demanda
  userData: {}
}
