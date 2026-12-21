gsap.to('.celda', {
scale: gsap.utils.distribute({ base: 0.5, amount: 2.5, from: 'center' }),
duration: 0.8,
stagger: { amount: 0.6, grid: 'auto', from: 'center' },
});
