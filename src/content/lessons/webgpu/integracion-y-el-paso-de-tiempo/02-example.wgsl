let a = aceleracion(pos, vel);
pos = pos + vel * h;          // velocidad vieja
vel = vel + a * h;
