const elevacion = Math.atan( 0.5 );          // 26,565 grados
const acimut = Math.PI / 4;                  // 45 grados
const r = 50;
camera.position.set(
  r * Math.cos( elevacion ) * Math.cos( acimut ),
  r * Math.sin( elevacion ),
  r * Math.cos( elevacion ) * Math.sin( acimut )
);
camera.lookAt( 0, 0, 0 );
