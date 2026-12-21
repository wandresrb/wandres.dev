fun NavController.irAPestana(destino: Any) {
    navigate(destino) {
        popUpTo(graph.findStartDestination().id) { saveState = true }
        launchSingleTop = true
        restoreState = true
    }
}
