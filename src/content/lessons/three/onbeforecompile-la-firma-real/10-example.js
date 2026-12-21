let program = programs.get( programCacheKey );

if ( program !== undefined ) {

  // salida temprana si el programa y el estado de luces son identicos
  if ( materialProperties.currentProgram === program && ... ) {
    updateCommonMaterialProperties( material, parameters );
    return program;
  }

} else {

  parameters.uniforms = programCache.getUniforms( material );

  material.onBeforeCompile( parameters, _this );

  program = programCache.acquireProgram( parameters, programCacheKey );
  programs.set( programCacheKey, program );
  materialProperties.uniforms = parameters.uniforms;

}
