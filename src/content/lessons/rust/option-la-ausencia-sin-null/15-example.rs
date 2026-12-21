use std::collections::HashMap;

let edades = HashMap::from([("ana", 30)]);
let ana: Option<&i32> = edades.get("ana");    // Some(&30)
let juan: Option<&i32> = edades.get("juan");  // None: ausencia normal, no un fallo
