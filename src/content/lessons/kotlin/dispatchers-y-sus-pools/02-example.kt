public abstract class CoroutineDispatcher : AbstractCoroutineContextElement(ContinuationInterceptor),
    ContinuationInterceptor {

    public open fun isDispatchNeeded(context: CoroutineContext): Boolean = true

    public abstract fun dispatch(context: CoroutineContext, block: Runnable)
}
