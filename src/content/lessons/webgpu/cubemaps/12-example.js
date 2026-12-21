const vistasCara = Array.from({ length: 6 }, (_, cara) => cubo.createView({
  dimension: '2d',
  baseArrayLayer: cara, arrayLayerCount: 1,
  baseMipLevel: 0,      mipLevelCount: 1,
}));

// Direcciones de mirada y vectores "arriba" de cada cara, en el orden de la spec.
const MIRADAS = [
  [ 1, 0, 0], [-1, 0, 0], [0,  1, 0], [0, -1, 0], [0, 0,  1], [0, 0, -1],
];
const ARRIBAS = [
  [0, -1, 0], [0, -1, 0], [0, 0,  1], [0, 0, -1], [0, -1, 0], [0, -1, 0],
];

function renderizarSonda(encoder, centro) {
  for (let cara = 0; cara < 6; cara++) {
    actualizarCamara(centro, MIRADAS[cara], ARRIBAS[cara], Math.PI / 2);

    const pass = encoder.beginRenderPass({
      colorAttachments: [{
        view: vistasCara[cara], loadOp: 'clear', storeOp: 'store',
        clearValue: [0, 0, 0, 1],
      }],
      depthStencilAttachment: {
        view: depthCara, depthLoadOp: 'clear', depthStoreOp: 'discard',
        depthClearValue: 1.0,
      },
    });
    dibujarEscena(pass);
    pass.end();
  }
}
