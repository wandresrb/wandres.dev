// La replica 0 queda aislada entre los instantes 10 y 25 del guion.
const parte = (de, a, t) => !(t > 10 && t < 25 && (de === 0) !== (a === 0));
