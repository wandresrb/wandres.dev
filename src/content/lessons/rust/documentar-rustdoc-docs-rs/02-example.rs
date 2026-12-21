//! # mi_crate
//!
//! Un parser tolerante a errores. Empieza por [`Parser::new`].

/// Analiza una cadena de configuracion.
///
/// # Examples
///
/// ```
/// # use mi_crate::Parser;
/// let cfg = Parser::new().parse("clave = 1")?;
/// assert_eq!(cfg.get("clave"), Some(&1));
/// # Ok::<(), mi_crate::Error>(())
/// ```
///
/// # Errors
///
/// Devuelve [`Error::Sintaxis`] si la entrada no es TOML valido.
///
/// # Panics
///
/// Entra en panico si se invoca antes de [`Parser::init`].
pub fn parse(&self, texto: &str) -> Result<Config, Error> { /* ... */ }
