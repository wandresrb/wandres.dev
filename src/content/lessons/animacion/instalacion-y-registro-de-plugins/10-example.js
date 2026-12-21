import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

// Esta linea no es burocracia: es lo que impide que el
// empaquetador borre las dos importaciones de arriba.
gsap.registerPlugin(ScrollTrigger, SplitText);
