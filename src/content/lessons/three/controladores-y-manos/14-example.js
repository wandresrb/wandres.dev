import { XRControllerModelFactory } from 'three/addons/webxr/XRControllerModelFactory.js';
import { XRHandModelFactory } from 'three/addons/webxr/XRHandModelFactory.js';

const fabricaMandos = new XRControllerModelFactory();
const fabricaManos = new XRHandModelFactory();

for (let i = 0; i < 2; i++) {
  const agarre = renderer.xr.getControllerGrip(i);
  agarre.add(fabricaMandos.createControllerModel(agarre));
  jugador.add(agarre);

  const mano = renderer.xr.getHand(i);
  mano.add(fabricaManos.createHandModel(mano));
  jugador.add(mano);
}
