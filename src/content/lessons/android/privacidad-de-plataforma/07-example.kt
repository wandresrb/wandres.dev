val gestor = getSystemService(AppOpsManager::class.java)
gestor?.setOnOpNotedCallback(
    mainExecutor,
    object : AppOpsManager.OnOpNotedCallback() {
        override fun onNoted(op: SyncNotedAppOp) = registrar(op.op, op.attributionTag)
        override fun onSelfNoted(op: SyncNotedAppOp) = registrar(op.op, op.attributionTag)
        override fun onAsyncNoted(op: AsyncNotedAppOp) = registrar(op.op, op.attributionTag)
    },
)
