import * as THREE from 'three';

function crearEtiqueta( texto, opciones = {} ) {
  const {
    tamanoFuente = 64,
    familia = 'system-ui, sans-serif',
    peso = '600',
    color = '#cdd6f4',
    fondo = 'rgba(17, 17, 27, 0.75)',
    margen = 18,
    radio = 12,
    escalaMundo = 0.008,
  } = opciones;

  const dpr = Math.min( window.devicePixelRatio || 1, 2 );
  const fuente = `${peso} ${tamanoFuente}px ${familia}`;

  // 1. Medir con un contexto desechable
  const medidor = document.createElement( 'canvas' ).getContext( '2d' );
  medidor.font = fuente;
  const anchoTexto = medidor.measureText( texto ).width;

  const ancho = Math.ceil( anchoTexto ) + margen * 2;
  const alto = Math.ceil( tamanoFuente * 1.35 ) + margen * 2;

  // 2. Dibujar a resolucion de dispositivo
  const canvas = document.createElement( 'canvas' );
  canvas.width = Math.ceil( ancho * dpr );
  canvas.height = Math.ceil( alto * dpr );

  const ctx = canvas.getContext( '2d' );
  ctx.scale( dpr, dpr );

  ctx.fillStyle = fondo;
  ctx.beginPath();
  ctx.roundRect( 0, 0, ancho, alto, radio );
  ctx.fill();

  ctx.font = fuente;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'center';
  ctx.fillStyle = color;
  ctx.fillText( texto, ancho / 2, alto / 2 );

  // 3. Convertir en textura
  const textura = new THREE.CanvasTexture( canvas );
  textura.colorSpace = THREE.SRGBColorSpace;   // es color, no un valor numerico
  textura.minFilter = THREE.LinearMipmapLinearFilter;
  textura.magFilter = THREE.LinearFilter;
  textura.generateMipmaps = true;

  const material = new THREE.SpriteMaterial( {
    map: textura,
    transparent: true,
    depthWrite: false,
  } );

  const sprite = new THREE.Sprite( material );
  sprite.scale.set( ancho * escalaMundo, alto * escalaMundo, 1 );
  return sprite;
}

const etiqueta = crearEtiqueta( 'Motor principal' );
etiqueta.position.set( 0, 1.4, 0 );
scene.add( etiqueta );
