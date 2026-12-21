const easeIn  = (n) => (p) => p ** n;
const easeOut = (n) => (p) => 1 - (1 - p) ** n;
