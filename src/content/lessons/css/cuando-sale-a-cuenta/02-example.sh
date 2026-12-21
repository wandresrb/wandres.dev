# limitar el eje de peso al rango que de verdad usas
python3 -m fontTools.varLib.instancer texto-var.ttf \
  wght=300:700 \
  -o texto-300-700.ttf

# fijar un eje en un valor y eliminarlo del archivo
python3 -m fontTools.varLib.instancer texto-var.ttf \
  wght=300:700 opsz=16 wdth=100 \
  -o texto-recortada.ttf
