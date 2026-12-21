setInterval(() => {
  console.log(
    "ST:", ScrollTrigger.getAll().length,
    "| tweens:", gsap.globalTimeline.getChildren(true, true, false).length
  );
}, 2000);
