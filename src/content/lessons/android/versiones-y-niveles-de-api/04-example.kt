fun esVersionDePreview(): Boolean =
    Build.VERSION.PREVIEW_SDK_INT > 0 || Build.VERSION.CODENAME != "REL"
