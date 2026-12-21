function visible(o, vista) {
  return o.x + o.w >= vista.x && o.x <= vista.x + vista.w &&
         o.y + o.h >= vista.y && o.y <= vista.y + vista.h;
}

for (const o of escena) {
  if (!visible(o, vista)) continue;   // ni siquiera lo intentamos
  ctx.fillStyle = o.color;
  ctx.fillRect(o.x - vista.x, o.y - vista.y, o.w, o.h);
}
