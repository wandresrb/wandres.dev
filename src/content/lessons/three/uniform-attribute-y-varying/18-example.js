import { mx_fractal_noise_float } from 'three/tsl';

// Caro: el ruido se evalua una vez por fragmento.
material.colorNode = mix(
  color( 0x101820 ), color( 0xffffff ),
  mx_fractal_noise_float( positionLocal.mul( 3 ), 5 )
);

// Barato: se evalua por vertice y llega interpolado.
material.colorNode = mix(
  color( 0x101820 ), color( 0xffffff ),
  mx_fractal_noise_float( positionLocal.mul( 3 ), 5 ).toVertexStage()
);
