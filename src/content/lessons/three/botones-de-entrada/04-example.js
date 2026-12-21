document.body.appendChild(
  ARButton.createButton(renderer, {
    requiredFeatures: ['hit-test'],
    optionalFeatures: ['dom-overlay', 'light-estimation', 'anchors'],
    domOverlay: { root: document.querySelector('#interfaz') },
  }),
);
