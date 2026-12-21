customElements.define(
  "mapa-leaflet",
  class extends HTMLElement {
    static get observedAttributes() {
      return ["lat", "lon"];
    }

    connectedCallback() {
      this._mapa = L.map(this).setView([this.lat(), this.lon()], 13);
      this._mapa.on("moveend", () => {
        const c = this._mapa.getCenter();
        this.dispatchEvent(
          new CustomEvent("centro-movido", { detail: { lat: c.lat, lon: c.lng } })
        );
      });
    }

    attributeChangedCallback() {
      if (this._mapa) this._mapa.setView([this.lat(), this.lon()]);
    }

    disconnectedCallback() {
      if (this._mapa) this._mapa.remove();
    }

    lat() {
      return parseFloat(this.getAttribute("lat") || "0");
    }
    lon() {
      return parseFloat(this.getAttribute("lon") || "0");
    }
  }
);
