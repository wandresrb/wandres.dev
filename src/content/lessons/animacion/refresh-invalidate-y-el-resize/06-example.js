gsap.to(".carril", {
  x: () => -(document.querySelector(".carril").scrollWidth - window.innerWidth),
  ease: "none",
  scrollTrigger: {
    trigger: ".escena",
    pin: true,
    scrub: 1,
    invalidateOnRefresh: true,
    end: () => "+=" + document.querySelector(".carril").scrollWidth,
  },
});
