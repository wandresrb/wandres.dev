val um = getSystemService(UsageStatsManager::class.java)
val cubo = um.appStandbyBucket   // ACTIVE, WORKING_SET, FRECUENT, RARE, RESTRICTED
registrar("Cubo actual: " + cubo)
