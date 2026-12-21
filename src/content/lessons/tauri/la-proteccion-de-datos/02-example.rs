// cifrar unos bytes con la protección del sistema
let protegido = dpapi::proteger(datos, Some(entropia))?;
std::fs::write(ruta, &protegido)?;   // esto ya se puede dejar en el disco

// y descifrarlos: solo funciona con la misma cuenta, en la misma máquina
let datos = dpapi::desproteger(&std::fs::read(ruta)?, Some(entropia))?;
