import { Text, preloadFont } from 'troika-three-text';

// 1. Precarga opcional pero muy recomendable: evita el parpadeo del primer sync
await new Promise( ( resolver ) => {
  preloadFont(
    {
      font: '/fonts/Inter-SemiBold.woff',
      characters: 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz 0123456789.,',
      sdfGlyphSize: 64,
    },
    resolver
  );
} );

// 2. Crear y configurar
const rotulo = new Text();
rotulo.text = 'Campos de distancia';
rotulo.font = '/fonts/Inter-SemiBold.woff';
rotulo.fontSize = 0.35;
rotulo.color = 0xcdd6f4;
rotulo.anchorX = 'center';
rotulo.anchorY = 'middle';
rotulo.maxWidth = 4;
rotulo.textAlign = 'center';
rotulo.lineHeight = 1.25;
rotulo.letterSpacing = 0.01;
rotulo.outlineWidth = '3%';
rotulo.outlineColor = 0x11111b;
rotulo.sdfGlyphSize = 64;

scene.add( rotulo );

// 3. sync() aplica los cambios. Es asincrono.
rotulo.sync( () => {
  // Aqui, y solo aqui, la geometria y el boundingSphere ya existen
  rotulo.geometry.computeBoundingBox();
} );
