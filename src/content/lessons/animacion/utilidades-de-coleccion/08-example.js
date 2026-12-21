const desordenados = gsap.utils.shuffle(gsap.utils.toArray('.pieza'));
gsap.from(desordenados, { autoAlpha: 0, stagger: { amount: 1 } });
