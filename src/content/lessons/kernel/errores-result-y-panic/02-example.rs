use kernel::prelude::*;
use kernel::error::code::*;

fn validar(tam: usize) -> Result<usize> {
    if tam == 0 {
        return Err(EINVAL);   // el -EINVAL del nivel 11, ahora un valor
    }
    if tam > MAX_TAM {
        return Err(EMSGSIZE);
    }
    Ok(tam)
}
