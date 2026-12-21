// AlmacenDarwin.swift  — un unico #if, en el nivel superior del archivo
#if canImport(Security)
import Security

public struct AlmacenLlavero: AlmacenDeSecretos { /* ... */ }
#endif
