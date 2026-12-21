const tl = gsap.timeline({ repeat: -1, repeatDelay: 0.8 });
tl.to("#forma", { duration: 0.8, morphSVG: "#forma-b" })
  .to("#forma", { duration: 0.8, morphSVG: "#forma-c" }, "+=0.8")
  .to("#forma", { duration: 0.8, morphSVG: "#forma" }, "+=0.8"); // vuelta al original
