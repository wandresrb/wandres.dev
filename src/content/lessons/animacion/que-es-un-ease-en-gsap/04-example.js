const easeIn    = (p) => p ** 3;
const easeOut   = (p) => 1 - (1 - p) ** 3;
const easeInOut = (p) => p < 0.5
  ? (p * 2) ** 3 / 2
  : 1 - ((1 - p) * 2) ** 3 / 2;
