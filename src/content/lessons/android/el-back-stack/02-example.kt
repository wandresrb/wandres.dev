navController.navigate(Detalle(id)) {
    popUpTo(Catalogo) { inclusive = false; saveState = true }
    launchSingleTop = true
    restoreState = true
}
