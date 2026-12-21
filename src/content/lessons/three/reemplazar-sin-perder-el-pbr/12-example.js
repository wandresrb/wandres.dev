import { lights } from 'three/tsl';

// Este material solo se ilumina con estas dos luces.
material.lightsNode = lights( [ luzPrincipal, luzRelleno ] );
