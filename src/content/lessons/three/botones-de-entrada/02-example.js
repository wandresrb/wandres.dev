import { VRButton } from 'three/addons/webxr/VRButton.js';
import { ARButton } from 'three/addons/webxr/ARButton.js';
import { XRButton } from 'three/addons/webxr/XRButton.js';

// Solo VR
document.body.appendChild(VRButton.createButton(renderer));

// Solo AR, con una funcionalidad requerida
document.body.appendChild(
  ARButton.createButton(renderer, { requiredFeatures: ['hit-test'] }),
);

// El que sirve para los dos: prueba AR y cae a VR
document.body.appendChild(XRButton.createButton(renderer));
