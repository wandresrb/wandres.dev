let a0 = aceleracion(pos, vel);
pos = pos + vel * h + a0 * (0.5 * h * h);
let a1 = aceleracion(pos, vel);
vel = vel + (a0 + a1) * (0.5 * h);
