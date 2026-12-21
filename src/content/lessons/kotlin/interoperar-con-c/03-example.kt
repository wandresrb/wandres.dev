kotlin {
    linuxX64 {
        compilations.getByName("main").cinterops {
            val zstd by creating {
                defFile(project.file("src/nativeInterop/cinterop/zstd.def"))
                packageName("zstd")
            }
        }
    }
}
