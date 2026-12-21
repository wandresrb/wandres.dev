const interfaz = document.querySelector('#interfaz-ar');

document.body.appendChild(
  ARButton.createButton(renderer, {
    requiredFeatures: ['hit-test'],
    optionalFeatures: ['dom-overlay'],
    domOverlay: { root: interfaz },
  }),
);
