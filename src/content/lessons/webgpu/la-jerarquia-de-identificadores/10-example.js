const WGX = 8, WGY = 8;
pass.dispatchWorkgroups(
  Math.ceil(1920 / WGX),   // 240
  Math.ceil(1080 / WGY),   // 135
);
