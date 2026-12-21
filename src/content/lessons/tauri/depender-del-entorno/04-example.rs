let v = Command::new(&ruta).arg("--version").output().await?;
let version = interpretar_version(&v.stdout).ok_or(Error::VersionIlegible)?;
if version < VERSION_MINIMA {
    return Err(Error::VersionAntigua { encontrada: version, minima: VERSION_MINIMA });
}
