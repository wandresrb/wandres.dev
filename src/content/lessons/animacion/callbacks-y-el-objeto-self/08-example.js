const tl = gsap.timeline({
  scrollTrigger: { trigger: ".historia", start: "top top", end: "+=4000", scrub: 1, pin: true },
});
tl.addLabel("origen").to(".a", { xPercent: -100 })
  .addLabel("crisis").to(".b", { xPercent: -100 })
  .addLabel("cierre").to(".c", { xPercent: -100 });

document.querySelector("#ir-a-crisis").addEventListener("click", () => {
  window.scrollTo({ top: tl.scrollTrigger.labelToScroll("crisis"), behavior: "smooth" });
});
