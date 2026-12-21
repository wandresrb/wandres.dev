const EPS_X = 0.5;    // medio pixel
const EPS_V = 1.0;    // un pixel por segundo

function enReposo(s, objetivo) {
  return Math.abs(s.x - objetivo) < EPS_X && Math.abs(s.v) < EPS_V;
}
