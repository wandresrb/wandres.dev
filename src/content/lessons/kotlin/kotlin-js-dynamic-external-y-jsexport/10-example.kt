@file:JsModule("@stripe/stripe-js")

external fun loadStripe(clave: String): Promise<Stripe>

external interface Stripe {
    fun elements(opciones: Opciones): Elements
}
