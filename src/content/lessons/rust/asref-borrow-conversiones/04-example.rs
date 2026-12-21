use std::path::Path;

fn componentes(ruta: impl AsRef<Path>) -> usize {
    ruta.as_ref().components().count()
}

fn main() {
    componentes("/etc/hosts");                     // &str
    componentes(String::from("/var/log"));         // String
    componentes(std::path::PathBuf::from("/tmp")); // PathBuf
    // los tres valen: los tres son AsRef<Path>
}
