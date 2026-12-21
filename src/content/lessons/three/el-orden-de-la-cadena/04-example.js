this.uniforms[ 'toneMappingExposure' ].value = renderer.toneMappingExposure;

if ( this._outputColorSpace !== renderer.outputColorSpace || this._toneMapping !== renderer.toneMapping ) {

  this._outputColorSpace = renderer.outputColorSpace;
  this._toneMapping = renderer.toneMapping;

  this.material.defines = {};

  if ( ColorManagement.getTransfer( this._outputColorSpace ) === SRGBTransfer ) this.material.defines.SRGB_TRANSFER = '';

  if ( this._toneMapping === LinearToneMapping ) this.material.defines.LINEAR_TONE_MAPPING = '';
  else if ( this._toneMapping === ACESFilmicToneMapping ) this.material.defines.ACES_FILMIC_TONE_MAPPING = '';
  // ... el resto de modos

  this.material.needsUpdate = true;

}
