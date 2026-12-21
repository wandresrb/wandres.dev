// src/lib/gsap.js
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Flip } from 'gsap/Flip';
import { CustomEase } from 'gsap/CustomEase';

gsap.registerPlugin(ScrollTrigger, Flip, CustomEase);

// Las curvas propias del proyecto, definidas una sola vez.
CustomEase.create('salida', '0.16, 1, 0.3, 1');

export { gsap, ScrollTrigger, Flip, CustomEase };
