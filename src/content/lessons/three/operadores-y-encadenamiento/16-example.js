export const saturation = /*@__PURE__*/ Fn( ( [ color, adjustment = float( 1 ) ] ) => {

  return adjustment.mix( luminance( color.rgb ), color.rgb );

} );
