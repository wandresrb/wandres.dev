const raw = MotionPathPlugin.getRawPath("#ruta");
const tramo = MotionPathPlugin.sliceRawPath(raw, 0.2, 0.6);
document.querySelector("#tramo").setAttribute("d", MotionPathPlugin.rawPathToString(tramo));
