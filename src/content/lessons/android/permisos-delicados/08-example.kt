val gestor = getSystemService(SensorPrivacyManager::class.java)
val micApagado = gestor?.supportsSensorToggle(SensorPrivacyManager.Sensors.MICROPHONE) == true
