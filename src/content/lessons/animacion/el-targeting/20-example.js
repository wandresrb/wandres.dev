// La camara de una escena 3D. GSAP no sabe ni le importa lo que es.
gsap.to(camara.position, { z: 12, duration: 2, ease: 'power1.inOut' });
gsap.to(camara.rotation, { y: Math.PI / 4, duration: 2 });
