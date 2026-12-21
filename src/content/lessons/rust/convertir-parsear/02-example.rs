let vista: &str = "Ada";

let a = vista.to_string();     // vía el trait Display; la más habitual y legible
let b = String::from(vista);   // conversión directa, sin pasar por formateo
let c = vista.to_owned();      // vía ToOwned: "dame la versión en propiedad de esta vista"
let d: String = vista.into();  // conversión genérica por el trait Into
