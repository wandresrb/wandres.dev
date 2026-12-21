val clase = currentWindowAdaptiveInfo().windowSizeClass

when {
    clase.isWidthAtLeastBreakpoint(WIDTH_DP_EXPANDED_LOWER_BOUND) -> TresPaneles()
    clase.isWidthAtLeastBreakpoint(WIDTH_DP_MEDIUM_LOWER_BOUND)   -> ListaDetalle()
    else                                                          -> ColumnaUnica()
}
