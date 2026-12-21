class CabecerasComunes : Interceptor {
    override fun intercept(chain: Interceptor.Chain): Response {
        val original = chain.request()
        val conCabeceras = original.newBuilder()
            .header("Accept", "application/json")
            .header("X-Cliente-Version", BuildConfig.VERSION_NAME)
            .build()
        return chain.proceed(conCabeceras)
    }
}
