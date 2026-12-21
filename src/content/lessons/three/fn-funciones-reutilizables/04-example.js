// efectos/ondas.js
export const ondaSuave = Fn( ( [ x, frecuencia = float( 1 ) ] ) => { /* ... */ } );

// material.js
import { ondaSuave } from './efectos/ondas.js';
material.colorNode = mix( color( 0x000000 ), color( 0xffffff ), ondaSuave( uv().x, 4 ) );
