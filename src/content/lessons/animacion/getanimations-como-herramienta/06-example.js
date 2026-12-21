await page.evaluate(() => {
  for (const a of document.getAnimations()) {
    const t = a.effect.getComputedTiming();
    Number.isFinite(t.activeDuration) ? a.finish() : a.cancel();
  }
});
await page.screenshot({ path: "estado.png" });
