val transiciones = listOf(
    ActivityTransition.Builder()
        .setActivityType(DetectedActivity.IN_VEHICLE)
        .setActivityTransition(ActivityTransition.ACTIVITY_TRANSITION_ENTER)
        .build(),
    ActivityTransition.Builder()
        .setActivityType(DetectedActivity.STILL)
        .setActivityTransition(ActivityTransition.ACTIVITY_TRANSITION_ENTER)
        .build(),
)

ActivityRecognition.getClient(context)
    .requestActivityTransitionUpdates(
        ActivityTransitionRequest(transiciones),
        pendingIntent,
    )
